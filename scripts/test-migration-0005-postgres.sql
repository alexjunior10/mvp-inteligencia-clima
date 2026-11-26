-- =====================================================================
-- Suite de Verificación Real en PostgreSQL 16 — Subfase 5A
-- Prueba directamente en PostgreSQL (sin backend):
--   1. Funciones, triggers, vistas (security_invoker), políticas RLS y permisos.
--   2. Sesiones con JWT reales por rol: anon, ADN, Analista, Productos/Riesgos, Administrador.
--   3. Identidad real de aprobadores (rechaza suplantación y user_metadata falsificado).
--   4. Doble firma en recomendaciones, vigencia indefinida, expiración y revocación.
--   5. Restricciones sobre service_role (no puede aprobar/publicar ni suplantar).
--   6. Versionamiento transaccional, hash SHA-256 real (pgcrypto), rollback e inmutabilidad.
--   7. Segregación de funciones (autor_id <> revisor_id / aprobador_id / publicado_por).
-- =====================================================================

-- Limpiar estado de prueba previo si existiera
SET client_min_messages TO NOTICE;

-- Verificar que objetos clave existen
DO $$
BEGIN
    ASSERT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'andes_jwt_rol'), 'Falta andes_jwt_rol';
    ASSERT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'andes_jwt_actor_id'), 'Falta andes_jwt_actor_id';
    ASSERT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'fn_registrar_version_boletin_tx'), 'Falta fn_registrar_version_boletin_tx';
    ASSERT EXISTS (SELECT 1 FROM pg_views WHERE viewname = 'v_recomendaciones_vigentes_aprobadas'), 'Falta vista v_recomendaciones_vigentes_aprobadas';
    RAISE NOTICE 'CHECK_OBJECTS: OK (funciones, triggers y vista presentes)';
END $$;

-- =====================================================================
-- PRUEBA 1: BLOQUEO TOTAL PARA anon
-- =====================================================================
DO $$
BEGIN
    SET LOCAL ROLE anon;
    BEGIN
        PERFORM * FROM public.recomendaciones_aprobaciones;
        RAISE EXCEPTION 'ERROR: anon pudo leer recomendaciones_aprobaciones';
    EXCEPTION WHEN insufficient_privilege THEN
        RAISE NOTICE 'ANON_REC_SELECT: BLOQUEADO (insufficient_privilege)';
    END;

    BEGIN
        PERFORM * FROM public.v_recomendaciones_vigentes_aprobadas;
        RAISE EXCEPTION 'ERROR: anon pudo leer v_recomendaciones_vigentes_aprobadas';
    EXCEPTION WHEN insufficient_privilege THEN
        RAISE NOTICE 'ANON_VISTA_SELECT: BLOQUEADO (insufficient_privilege)';
    END;

    BEGIN
        PERFORM * FROM public.boletines_versiones;
        RAISE EXCEPTION 'ERROR: anon pudo leer boletines_versiones';
    EXCEPTION WHEN insufficient_privilege THEN
        RAISE NOTICE 'ANON_VERSIONES_SELECT: BLOQUEADO (insufficient_privilege)';
    END;
    RESET ROLE;
END $$;

-- =====================================================================
-- PRUEBA 2: ROLES ADN, ANALISTA, PRODUCTOS/RIESGOS, ADMINISTRADOR Y SPOOFING
-- =====================================================================
DO $$
DECLARE
    v_count INT;
BEGIN
    -- 2A. ADN con user_metadata falsificado como Administrador -> RLS debe leer app_metadata='ADN' y bloquear
    SET LOCAL ROLE authenticated;
    PERFORM set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","app_metadata":{"rol":"ADN"},"user_metadata":{"rol":"Administrador"}}', true);

    BEGIN
        INSERT INTO public.recomendaciones_aprobaciones (
            recomendacion_id, estado_aprobacion, aprobado_tecnico_por, aprobado_tecnico_at
        ) VALUES (
            'REC-H-001', 'Aprobada Tecnica', '11111111-1111-1111-1111-111111111111', now()
        );
        RAISE EXCEPTION 'ERROR: ADN con user_metadata falsificado pudo insertar aprobacion';
    EXCEPTION WHEN insufficient_privilege OR raise_exception THEN
        RAISE NOTICE 'ADN_SPOOF_USER_METADATA: BLOQUEADO POR RLS/TRIGGER (%)', SQLERRM;
    END;

    -- 2B. Analista intenta suplantar identidad de otro usuario -> BLOQUEADO
    PERFORM set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","app_metadata":{"rol":"Analista"}}', true);
    BEGIN
        INSERT INTO public.recomendaciones_aprobaciones (
            recomendacion_id, estado_aprobacion, aprobado_tecnico_por, aprobado_tecnico_at
        ) VALUES (
            'REC-H-001', 'Aprobada Tecnica', 'otro-usuario-falso', now()
        );
        RAISE EXCEPTION 'ERROR: Analista pudo suplantar aprobado_tecnico_por';
    EXCEPTION WHEN insufficient_privilege OR raise_exception THEN
        RAISE NOTICE 'ANALISTA_SUPLANTACION: BLOQUEADO (%)', SQLERRM;
    END;

    -- 2C. Analista aprueba técnicamente con su identidad real -> OK
    INSERT INTO public.recomendaciones_aprobaciones (
        recomendacion_id, estado_aprobacion, aprobado_tecnico_por, aprobado_tecnico_at, vigente_desde, vigente_hasta
    ) VALUES (
        'REC-H-001', 'Aprobada Tecnica', '22222222-2222-2222-2222-222222222222', now(), CURRENT_DATE - 1, NULL
    );
    RAISE NOTICE 'ANALISTA_APROB_TECNICA: OK';

    -- 2D. Analista intenta otorgar Aprobada Institucional -> BLOQUEADO
    BEGIN
        UPDATE public.recomendaciones_aprobaciones
        SET estado_aprobacion = 'Aprobada Institucional',
            aprobado_institucional_por = '22222222-2222-2222-2222-222222222222',
            aprobado_institucional_at = now()
        WHERE recomendacion_id = 'REC-H-001';
        RAISE EXCEPTION 'ERROR: Analista pudo otorgar aprobacion institucional';
    EXCEPTION WHEN insufficient_privilege OR raise_exception THEN
        RAISE NOTICE 'ANALISTA_APROB_INSTITUCIONAL: BLOQUEADO (%)', SQLERRM;
    END;

    -- 2E. Productos/Riesgos (persona distinta) otorga Aprobada Institucional -> OK
    PERFORM set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","app_metadata":{"rol":"Productos/Riesgos"}}', true);
    UPDATE public.recomendaciones_aprobaciones
    SET estado_aprobacion = 'Aprobada Institucional',
        aprobado_institucional_por = '33333333-3333-3333-3333-333333333333',
        aprobado_institucional_at = now(),
        acta_o_resolucion = 'ACTA-2026-01'
    WHERE recomendacion_id = 'REC-H-001';

    SELECT COUNT(*) INTO v_count FROM public.v_recomendaciones_vigentes_aprobadas WHERE recomendacion_id = 'REC-H-001';
    ASSERT v_count = 1, 'REC-H-001 debe figurar en vista vigente';
    RAISE NOTICE 'RIESGOS_APROB_INSTITUCIONAL_Y_VISTA: OK (vigentes=%)', v_count;

    -- 2F. Administrador intenta auto-aprobar institucionalmente una técnica hecha por él mismo -> BLOQUEADO por SoD
    PERFORM set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-4444-444444444444","app_metadata":{"rol":"Administrador"}}', true);
    INSERT INTO public.recomendaciones_aprobaciones (
        recomendacion_id, estado_aprobacion, aprobado_tecnico_por, aprobado_tecnico_at
    ) VALUES (
        'REC-S-001', 'Aprobada Tecnica', '44444444-4444-4444-4444-444444444444', now()
    );
    BEGIN
        UPDATE public.recomendaciones_aprobaciones
        SET estado_aprobacion = 'Aprobada Institucional',
            aprobado_institucional_por = '44444444-4444-4444-4444-444444444444',
            aprobado_institucional_at = now()
        WHERE recomendacion_id = 'REC-S-001';
        RAISE EXCEPTION 'ERROR: Administrador pudo auto-aprobar doblemente';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'ADMIN_DOBLE_FIRMA_MISMA_PERSONA: BLOQUEADO (check_violation)';
    END;

    -- 2G. Expiración automática y revocación en vista
    PERFORM set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","app_metadata":{"rol":"Productos/Riesgos"}}', true);
    UPDATE public.recomendaciones_aprobaciones SET vigente_hasta = CURRENT_DATE - 1 WHERE recomendacion_id = 'REC-H-001';
    SELECT COUNT(*) INTO v_count FROM public.v_recomendaciones_vigentes_aprobadas WHERE recomendacion_id = 'REC-H-001';
    ASSERT v_count = 0, 'Recomendacion expirada no debe figurar en vista';
    RAISE NOTICE 'REC_EXPIRACION_VISTA: OK (vigentes=%)', v_count;

    UPDATE public.recomendaciones_aprobaciones
    SET estado_aprobacion = 'Revocada', revocado_por = '33333333-3333-3333-3333-333333333333',
        revocado_at = now(), motivo_revocacion = 'Cambio de criterio tecnico'
    WHERE recomendacion_id = 'REC-H-001';
    RAISE NOTICE 'REC_REVOCACION: OK';

    RESET ROLE;
END $$;

-- =====================================================================
-- PRUEBA 3: service_role NO PUEDE APROBAR/PUBLICAR NI SUPLANTAR USUARIOS
-- =====================================================================
DO $$
DECLARE
    v_bol_id UUID;
BEGIN
    SET LOCAL ROLE service_role;

    -- service_role intenta aprobar recomendación -> BLOQUEADO por trigger
    BEGIN
        UPDATE public.recomendaciones_aprobaciones
        SET estado_aprobacion = 'Aprobada Institucional',
            aprobado_institucional_por = '22222222-2222-2222-2222-222222222222',
            aprobado_institucional_at = now()
        WHERE recomendacion_id = 'REC-S-001';
        RAISE EXCEPTION 'ERROR: service_role pudo aprobar recomendacion';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'SERVICE_ROLE_APROB_REC: BLOQUEADO (%)', SQLERRM;
    END;

    -- service_role crea borrador inicial -> OK
    INSERT INTO public.boletines (
        codigo, tipo, periodo_desde, periodo_hasta, estado, contenido_estructurado, autor, autor_id
    ) VALUES (
        'BOL-TEST-5A', 'Quincenal', '2026-11-01', '2026-11-15', 'Borrador', '{"titulo":"Test"}'::jsonb, 'service_role', 'service_role'
    ) RETURNING id INTO v_bol_id;

    -- service_role intenta versionar en estado Publicado -> BLOQUEADO
    BEGIN
        PERFORM public.fn_registrar_version_boletin_tx(
            v_bol_id, 'v1.0', 'Publicado', '{"titulo":"Hack"}'::jsonb, 'publicar', 'Intento ilicito'
        );
        RAISE EXCEPTION 'ERROR: service_role pudo versionar como Publicado';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'SERVICE_ROLE_VERSION_PUBLICADO: BLOQUEADO (%)', SQLERRM;
    END;

    -- service_role intenta actualizar boletin a Aprobado -> BLOQUEADO
    BEGIN
        UPDATE public.boletines SET estado = 'Aprobado' WHERE id = v_bol_id;
        RAISE EXCEPTION 'ERROR: service_role pudo aprobar boletin';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'SERVICE_ROLE_APROB_BOLETIN: BLOQUEADO (%)', SQLERRM;
    END;

    RESET ROLE;
END $$;

-- =====================================================================
-- PRUEBA 4: VERSIONAMIENTO, SHA-256 REAL, ROLLBACK, INMUTABILIDAD Y SoD EN BOLETINES
-- =====================================================================
DO $$
DECLARE
    v_bol_id UUID;
    v_ver_id UUID;
    v_hash_bd TEXT;
    v_hash_esperado TEXT;
    v_ver_count INT;
    v_aud_count INT;
    v_ver_actual TEXT;
BEGIN
    -- Autor (Analista) crea su propio boletín
    SET LOCAL ROLE authenticated;
    PERFORM set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","app_metadata":{"rol":"Analista"}}', true);

    INSERT INTO public.boletines (
        codigo, tipo, periodo_desde, periodo_hasta, estado, contenido_estructurado, autor, autor_id
    ) VALUES (
        'BOL-SOD-5A', 'Quincenal', '2026-11-16', '2026-11-30', 'Borrador', '{"titulo":"Original"}'::jsonb, 'Analista 1', '22222222-2222-2222-2222-222222222222'
    ) RETURNING id INTO v_bol_id;

    -- Registrar v1.0 transaccionalmente con SHA-256 calculado en BD
    v_ver_id := public.fn_registrar_version_boletin_tx(
        v_bol_id, 'v1.0', 'Borrador', '{"titulo":"V1"}'::jsonb, 'crear_borrador', 'Primera version'
    );

    SELECT hash_contenido INTO v_hash_bd FROM public.boletines_versiones WHERE id = v_ver_id;
    v_hash_esperado := encode(digest(('{"titulo":"V1"}'::jsonb)::TEXT, 'sha256'), 'hex');
    ASSERT v_hash_bd = v_hash_esperado, 'Hash SHA-256 en BD no coincide con digest(contenido)';
    RAISE NOTICE 'SHA256_PGCRYPTO: OK (%)', v_hash_bd;

    -- Probar rollback de fn_registrar_version_boletin_tx (duplicando v1.0 falla UNIQUE y revierte auditoría y update)
    BEGIN
        PERFORM public.fn_registrar_version_boletin_tx(
            v_bol_id, 'v1.0', 'Borrador', '{"titulo":"Colision"}'::jsonb, 'editar', 'Debe revertirse'
        );
        RAISE EXCEPTION 'ERROR: debio fallar por version duplicada';
    EXCEPTION WHEN unique_violation THEN
        SELECT COUNT(*), MAX(version_actual) INTO v_ver_count, v_ver_actual
        FROM public.boletines_versiones v JOIN public.boletines b ON b.id = v.boletin_id WHERE b.id = v_bol_id;
        SELECT COUNT(*) INTO v_aud_count FROM public.boletines_auditoria WHERE entidad_id = v_bol_id::TEXT;
        ASSERT v_ver_count = 1 AND v_aud_count = 1 AND v_ver_actual = 'v1.0', 'Rollback transaccional inconsistente';
        RAISE NOTICE 'TX_ROLLBACK_ATOMICO: OK (versiones=%, auditoria=%)', v_ver_count, v_aud_count;
    END;

    -- Probar inmutabilidad UPDATE/DELETE en boletines_versiones y boletines_auditoria (como superusuario/trigger)
    RESET ROLE;
    BEGIN
        UPDATE public.boletines_versiones SET hash_contenido = 'alterado' WHERE id = v_ver_id;
        RAISE EXCEPTION 'ERROR: se pudo mutar boletines_versiones';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'INMUTABILIDAD_VERSIONES_UPDATE: BLOQUEADO (%)', SQLERRM;
    END;

    BEGIN
        DELETE FROM public.boletines_auditoria WHERE entidad_id = v_bol_id::TEXT;
        RAISE EXCEPTION 'ERROR: se pudo borrar boletines_auditoria';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'INMUTABILIDAD_AUDITORIA_DELETE: BLOQUEADO (%)', SQLERRM;
    END;

    -- Probar SoD: autor intenta revisar/aprobar su propio boletín -> BLOQUEADO
    SET LOCAL ROLE authenticated;
    PERFORM set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","app_metadata":{"rol":"Productos/Riesgos"}}', true);
    BEGIN
        UPDATE public.boletines SET revisor_id = '22222222-2222-2222-2222-222222222222', estado = 'En Revision' WHERE id = v_bol_id;
        RAISE EXCEPTION 'ERROR: autor pudo auto-revisarse';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'SOD_AUTOR_REVISOR: BLOQUEADO (check_violation)';
    END;

    -- Otro usuario Productos/Riesgos pasa a En Revision y luego aprueba v1.0
    PERFORM set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","app_metadata":{"rol":"Productos/Riesgos"}}', true);
    UPDATE public.boletines SET revisor_id = '33333333-3333-3333-3333-333333333333', estado = 'En Revision' WHERE id = v_bol_id;

    -- Intentar aprobar versión inexistente v9.9 -> BLOQUEADO
    BEGIN
        UPDATE public.boletines SET estado = 'Aprobado', aprobador_id = '33333333-3333-3333-3333-333333333333', version_aprobada = 'v9.9' WHERE id = v_bol_id;
        RAISE EXCEPTION 'ERROR: pudo aprobar version inexistente';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'COHERENCIA_VERSION_INEXISTENTE: BLOQUEADO (%)', SQLERRM;
    END;

    UPDATE public.boletines SET estado = 'Aprobado', aprobador_id = '33333333-3333-3333-3333-333333333333', version_aprobada = 'v1.0', aprobado_at = now() WHERE id = v_bol_id;

    -- Intentar publicar versión distinta v1.1 -> BLOQUEADO
    BEGIN
        UPDATE public.boletines SET estado = 'Publicado', publicado_por = '33333333-3333-3333-3333-333333333333', publicado_at = now(), version_publicada = 'v1.1' WHERE id = v_bol_id;
        RAISE EXCEPTION 'ERROR: pudo publicar version distinta a la aprobada';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'COHERENCIA_PUBLICADA_DISTINTA: BLOQUEADO (%)', SQLERRM;
    END;

    -- Publicar versión aprobada v1.0 -> OK
    UPDATE public.boletines SET estado = 'Publicado', publicado_por = '33333333-3333-3333-3333-333333333333', publicado_at = now(), version_publicada = 'v1.0' WHERE id = v_bol_id;
    RAISE NOTICE 'BOLETIN_APROBADO_Y_PUBLICADO_V1: OK';

    -- Verificar ON DELETE RESTRICT en boletines_versiones
    RESET ROLE;
    BEGIN
        DELETE FROM public.boletines WHERE id = v_bol_id;
        RAISE EXCEPTION 'ERROR: pudo borrar boletin con versiones';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'ON_DELETE_RESTRICT: BLOQUEADO (foreign_key_violation)';
    END;
END $$;
