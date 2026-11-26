// Dataset Real ERA5 para el Módulo Sequías — Andes Clima
// Centro Europeo de Pronóstico a Plazo Medio (ECMWF ERA5)
// Línea base histórica oficial: 30 años (1991–2020)
// Actualizado con fecha de corte dinámico (D-L)

export interface LocalityInfo {
  id: string;
  distrito: string;
  provincia: string;
  departamento: string;
  altitud_msnm: number;
  lat: number;
  lon: number;
  ubigeo: string;
  svgX: number;
  svgY: number;
}

export interface ChartPoint {
  day: number;
  date: string;
  fullDate: string;
  dailyRain: number;
  accumObs: number;
  accumNorm: number;
  thresholdP20: number;
  thresholdP10: number;
}

export interface WindowEvaluation {
  estadoCalculo: string;
  fechaCorte: string;
  latenciaDias: number;
  acumuladoObservadoMm: number;
  normalClimatologicaMm: number;
  anomaliaPorcentual: number;
  clasificacion: {
    codigo: string;
    etiquetaAmigable: string;
    recomendacionOperativa?: string;
    recomendacionAccion?: string;
    diagnostico?: string;
    colorHex: string;
    bgHex: string;
    borderHex?: string;
    nivelAlerta: number;
  };
  umbralesReferenciaMm: {
    limiteCriticoP10: number;
    limiteEscasoP20: number;
    limiteLigBajoP40: number;
    normalMedianaP50: number;
    limiteAbundanteP60: number;
    limiteExcesivoP80: number;
  };
  chartSeries: ChartPoint[];
}

export interface LocalityData {
  info: LocalityInfo;
  windows: Record<'30' | '60' | '90', WindowEvaluation>;
}

export const MAP_GEOMETRIES = {
  "deptPaths": {
    "APURIMAC": "M201.7,304.2 L190.1,306.3 L182.6,304.7 L173.8,305.4 L166.7,303.2 L162.4,307.6 L160.4,312.4 L158.3,308.3 L148.4,305.9 L142.4,302.2 L131.7,306.6 L126.5,305.3 L122.4,307.9 L115.2,308.1 L112.6,310 L104.7,307.7 L100.4,308.7 L98.8,312.8 L89.9,319.2 L81.1,313.7 L80.4,306.3 L87.2,303.2 L84.6,297.5 L87,296.1 L84.4,290.1 L80.7,287.4 L86.9,271.5 L76,256.6 L75.2,251.4 L71,243.4 L68.5,242.3 L66.5,236.6 L60.9,229.6 L69.6,227.2 L61.4,220.6 L56.1,219.4 L53.6,208.5 L50,199.2 L54.3,191.4 L52.7,189.8 L55.5,182.8 L60,180.3 L63.3,188.5 L72.6,191 L80.4,194.6 L90.4,202 L98.9,203.1 L105.1,202.3 L117.6,205.7 L120.1,201 L132,203.4 L141.8,201.6 L146.6,198.6 L155.1,198.6 L156,200.7 L166.2,201.6 L171.5,206.3 L181.3,208.8 L183.5,211.2 L191.7,212 L207.3,216.5 L209.5,220.9 L220.8,224.7 L228.3,224.7 L238.9,231.2 L245.2,241.5 L247.6,243.4 L248.1,250.3 L246.3,255.6 L247.5,259.9 L243.3,263.7 L244.8,266 L233.1,275.3 L227.4,278.2 L226.3,282.7 L218.8,285.8 L214.3,285.4 L210.4,289.3 L206.6,289 L198.3,295.1 L202.8,299.6 L201.7,304.2 Z",
    "AREQUIPA": "M-85.3,369.1 L-82.7,368.4 L-77.7,359.7 L-73.7,357.2 L-70.6,349.4 L-63,344.9 L-56.9,343.9 L-51,340.5 L-46.2,343.6 L-33.8,344.6 L-27.9,343.9 L-16.7,346.9 L-10.9,347.4 L-9.7,353.2 L-12.1,357.9 L-1.1,362.1 L-3.1,364.8 L0,372.1 L11.7,373.2 L16.4,367.9 L22.7,364.9 L29,370.2 L23.7,381.5 L25.5,384.6 L39.1,373 L47.6,367.7 L46.9,361.8 L48.5,359.4 L54.3,359.2 L59.7,364.3 L67.9,368.7 L71.5,366.9 L81.9,366.3 L94.6,361.9 L100.2,365.4 L110.9,364.9 L112,356.8 L116.3,356.1 L124.2,357.8 L130.6,350.8 L131.2,347.8 L138.2,343.5 L143,337.6 L144.9,328.7 L140,324 L143.1,316.9 L149.8,312.8 L160.4,312.4 L162.4,307.6 L166.7,303.2 L173.8,305.4 L182.6,304.7 L190.1,306.3 L201.7,304.2 L200.2,308.4 L201.8,313.6 L208.9,317.9 L219,318.5 L226,316 L237.8,313.8 L239.6,318.2 L248.6,321.9 L250,316.7 L249.2,306.9 L255.1,301.8 L260.3,306.2 L258.4,309.7 L262.2,314.8 L265.9,314.9 L270.1,323 L276.1,323.7 L281.8,327.3 L279.5,333.2 L275.5,337.9 L290.4,339.9 L294,343.9 L299.3,342.7 L301.2,337.4 L307.7,338.9 L310.5,337.2 L308.2,330.3 L316.6,332.1 L323,338.9 L329.3,342.3 L335.4,338.7 L341.3,338.3 L348.3,342.3 L344.2,345.8 L346.4,349.6 L341.9,352.7 L345.9,356.3 L347.5,362.5 L344.9,367.6 L356.2,369.6 L359.8,366 L364.8,370.1 L362.5,372.9 L363.2,379.2 L373.2,385.8 L375.2,391.5 L371.2,397.5 L381.4,409 L384,413.6 L384.8,419.9 L379.9,420.1 L377.9,423.2 L380.3,435.4 L368.9,441 L365.7,441.1 L366.9,449.6 L369.3,453.7 L365,456.6 L355.5,453.5 L348.7,454.8 L337,454.2 L337.1,461.1 L333.3,466.5 L332.2,475.7 L328,477.9 L323.4,475.2 L317.2,476.9 L315.1,482.2 L315.5,487.3 L321.7,500.2 L326.7,500.3 L330.8,506.3 L315.5,519.4 L310,522.1 L288,516.1 L274.5,513.8 L269.5,511.7 L262.3,505.7 L249.5,499.9 L245.4,500.2 L230.5,490.4 L222,488.1 L221.2,484.1 L214.1,478.9 L204.4,473.9 L193.9,471.7 L175.6,469.6 L168.6,467.6 L152.7,458.6 L144.9,458.4 L137.6,456 L125.9,450.3 L118.6,449.7 L109.8,446.9 L108.8,443.5 L93.7,438.8 L75,434.5 L66.3,433.7 L63.1,431.6 L47.5,426.6 L45.3,424.5 L29.5,416.9 L27.1,411.6 L14.7,407.1 L6.4,405.3 L2.7,402.1 L-3.1,402.8 L-10.3,401.2 L-15.4,398.3 L-18,392.7 L-39.9,386.5 L-49.6,382.2 L-58.6,379.4 L-67.3,374.9 L-78,370.5 L-85.3,369.1 Z M343.7,447.4 L352.7,449.3 L353.5,444.5 L342.4,445 L343.7,447.4 Z",
    "CUSCO": "M201.7,304.2 L202.8,299.6 L198.3,295.1 L206.6,289 L210.4,289.3 L214.3,285.4 L218.8,285.8 L226.3,282.7 L227.4,278.2 L233.1,275.3 L244.8,266 L243.3,263.7 L247.5,259.9 L246.3,255.6 L248.1,250.3 L247.6,243.4 L245.2,241.5 L238.9,231.2 L228.3,224.7 L220.8,224.7 L209.5,220.9 L207.3,216.5 L191.7,212 L183.5,211.2 L181.3,208.8 L171.5,206.3 L166.2,201.6 L156,200.7 L155.1,198.6 L146.6,198.6 L141.8,201.6 L132,203.4 L120.1,201 L111.7,197.1 L105,190.9 L96.9,177.2 L93.9,175.1 L90.7,168.8 L85.9,165.4 L85.7,157.8 L78.3,153.2 L74.4,146.6 L63.4,136.3 L60.9,137.7 L55,134 L52.2,127.2 L45.6,116.8 L36.9,111 L35.3,103.2 L41.5,101.7 L50.4,103 L55,101.4 L62.1,105.2 L65.3,105.3 L73.1,114.5 L78.3,114.4 L80.1,106.1 L91.6,101.4 L94.2,96.4 L103.5,94.4 L98.5,88.6 L99.5,84.8 L95.2,82.2 L94.8,78.4 L89.3,73 L79.7,69.5 L80.1,61 L76.3,54.8 L81.7,49.2 L93.8,44.2 L90.5,39.2 L97.1,31.9 L106.9,25.9 L115,26 L121,24.1 L128.3,24.4 L140.5,21.9 L144.6,16.5 L146.9,21.9 L150.2,23.4 L148.8,27.5 L154.8,29.7 L166.1,31.9 L172.3,28.9 L175.8,31.7 L186.5,35.6 L194.7,36.1 L200.8,32.2 L212,27.6 L219.8,25.5 L227.4,28.7 L226.4,32 L221.5,36 L219,49.5 L206.5,58.9 L212.9,65.2 L210.6,68.7 L217.1,71.1 L215.4,74 L216.6,80.4 L222.4,81.1 L225.2,83.6 L224.1,87.6 L234.6,88 L243.4,90.2 L244.1,94.9 L242.2,102.9 L250.1,105.1 L256.8,109.7 L256.4,116.2 L247,119.7 L245.9,125.6 L250.3,126.7 L255.8,131.3 L258.6,137.5 L256.2,139.8 L266.9,143.8 L274.7,145 L281.7,149.2 L287.5,144.5 L297.9,141.2 L303.2,142 L314.4,151.6 L318.3,157.4 L325,156.5 L330.9,161.2 L337.8,163.8 L345,164.8 L345.6,174 L350.7,185.6 L359.6,188.5 L366.9,180.1 L372.8,175.4 L381.5,171.7 L390.8,175.1 L401.7,173.5 L409.7,174.7 L413.8,178.9 L423.3,179.4 L431.6,182.1 L428.1,187.6 L431.1,192.3 L430.3,197 L425.6,198.8 L424.5,203.4 L415.6,209.8 L414.7,213.9 L406.5,216.8 L402.3,220.6 L395.6,221.2 L393.4,227.5 L397.4,232.9 L394.9,235.1 L389.7,233.8 L382.8,237.5 L382.6,244.1 L379.4,251.4 L386.7,255.2 L385.2,259.5 L378.8,263.3 L375.2,268.3 L377.3,271.7 L373.7,276.4 L368.3,279.3 L365.7,283 L368.3,286.2 L364.5,291.2 L364,296.8 L351.6,304.6 L358.3,311.9 L362.7,310.7 L366.8,312.7 L364.8,318.1 L365.8,327.8 L363.7,330 L366.8,346.9 L368.3,350.2 L365.8,353 L369.4,356.4 L362.8,360.9 L359.8,366 L356.2,369.6 L344.9,367.6 L347.5,362.5 L345.9,356.3 L341.9,352.7 L346.4,349.6 L344.2,345.8 L348.3,342.3 L341.3,338.3 L335.4,338.7 L329.3,342.3 L323,338.9 L316.6,332.1 L308.2,330.3 L310.5,337.2 L307.7,338.9 L301.2,337.4 L299.3,342.7 L294,343.9 L290.4,339.9 L275.5,337.9 L279.5,333.2 L281.8,327.3 L276.1,323.7 L270.1,323 L265.9,314.9 L262.2,314.8 L258.4,309.7 L260.3,306.2 L255.1,301.8 L249.2,306.9 L250,316.7 L248.6,321.9 L239.6,318.2 L237.8,313.8 L226,316 L219,318.5 L208.9,317.9 L201.8,313.6 L200.2,308.4 L201.7,304.2 Z M337.1,289.4 L345.4,292.7 L346.9,290.8 L336.8,285.7 L337.1,289.4 Z",
    "MADRE DE DIOS": "M431.6,182.1 L423.3,179.4 L413.8,178.9 L409.7,174.7 L401.7,173.5 L390.8,175.1 L381.5,171.7 L372.8,175.4 L366.9,180.1 L359.6,188.5 L350.7,185.6 L345.6,174 L345,164.8 L337.8,163.8 L330.9,161.2 L325,156.5 L318.3,157.4 L314.4,151.6 L303.2,142 L297.9,141.2 L287.5,144.5 L281.7,149.2 L274.7,145 L266.9,143.8 L256.2,139.8 L258.6,137.5 L255.8,131.3 L250.3,126.7 L245.9,125.6 L247,119.7 L256.4,116.2 L256.8,109.7 L250.1,105.1 L242.2,102.9 L244.1,94.9 L243.4,90.2 L234.6,88 L224.1,87.6 L225.2,83.6 L222.4,81.1 L216.6,80.4 L215.4,74 L217.1,71.1 L210.6,68.7 L212.9,65.2 L206.5,58.9 L219,49.5 L221.5,36 L226.4,32 L227.4,28.7 L231.9,21.7 L231.7,17.1 L240.4,8.9 L233.4,5.5 L233.7,0.9 L239.4,-0.8 L248.1,0.9 L252,-0.9 L271.9,0 L284.7,-0.3 L305.5,-4 L324.7,-4 L334,-12.7 L335.7,-17.9 L339.7,-19.8 L338.8,-25.8 L342.5,-34.9 L350.1,-41.2 L361.4,-43.3 L367.8,-51.4 L367.9,-54.8 L372.6,-55.9 L377.5,-59.5 L384.3,-61.7 L396.7,-69.9 L396.4,-71.8 L402.7,-76.4 L400.2,-80.1 L400.8,-85.4 L406.7,-90 L406.8,-41.5 L406.8,0 L416.2,-5.5 L424.3,-0.4 L427.7,3.2 L440.5,5.9 L447.5,4.1 L452.5,4.5 L458.9,2.5 L464,-0.8 L471.4,-1.9 L479.6,-5.9 L485.5,-6.6 L497.9,-5.8 L503.2,-2.9 L514.8,-3.5 L519,-4.8 L522.7,-2.8 L559.6,41.5 L573.4,56.6 L588.3,76.1 L623,124.6 L618.8,131.6 L614.4,133.8 L615.8,138.1 L613.3,143.3 L603.1,150.6 L602.9,154.4 L599,156.6 L599,166.5 L550.6,182.4 L513.4,194.5 L477.3,186.5 L470.9,184.7 L430,175.7 L431.6,182.1 Z",
    "MOQUEGUA": "M348.8,566.7 L341.4,562.3 L323.1,555.1 L326.5,551.4 L324.6,547.4 L323,538 L320.6,530.8 L310,522.1 L315.5,519.4 L330.8,506.3 L326.7,500.3 L321.7,500.2 L315.5,487.3 L315.1,482.2 L317.2,476.9 L323.4,475.2 L328,477.9 L332.2,475.7 L333.3,466.5 L337.1,461.1 L337,454.2 L348.7,454.8 L355.5,453.5 L365,456.6 L369.3,453.7 L366.9,449.6 L365.7,441.1 L368.9,441 L380.3,435.4 L377.9,423.2 L379.9,420.1 L384.8,419.9 L384,413.6 L389.7,416.8 L396.6,418 L403.5,414.5 L412.7,414.4 L416.4,417.6 L429.3,421.7 L430.1,427.8 L434.8,432.7 L437.1,442.2 L432.3,447.4 L437.7,449.6 L441.3,455.2 L449.3,457.4 L455.1,462 L455.9,466 L464.8,469.8 L469.3,467.6 L474.3,469.9 L475,476 L468.9,478.8 L464.4,482.9 L464.1,489.4 L458.3,493.4 L447.2,494.5 L445.9,490.3 L451.8,482.5 L440.5,479.6 L425.8,485.3 L423.2,493.9 L424.9,505.2 L420.2,506.1 L416.2,512.4 L407.2,516.3 L399,517.2 L395.5,521.2 L391.5,530.1 L393.3,531.8 L377.4,544.6 L373.8,555.6 L364.9,554.9 L352.8,561.2 L348.8,566.7 Z",
    "PUNO": "M593.8,448.9 L593.8,434.8 L605.3,442 L605.3,444.3 L593.8,448.9 Z M514.1,522.3 L508.3,521.3 L504.1,523 L497.8,518.1 L490.9,518.7 L470.1,509.1 L469.3,503.1 L463.5,499 L458.3,493.4 L464.1,489.4 L464.4,482.9 L468.9,478.8 L475,476 L474.3,469.9 L469.3,467.6 L464.8,469.8 L455.9,466 L455.1,462 L449.3,457.4 L441.3,455.2 L437.7,449.6 L432.3,447.4 L437.1,442.2 L434.8,432.7 L430.1,427.8 L429.3,421.7 L416.4,417.6 L412.7,414.4 L403.5,414.5 L396.6,418 L389.7,416.8 L384,413.6 L381.4,409 L371.2,397.5 L375.2,391.5 L373.2,385.8 L363.2,379.2 L362.5,372.9 L364.8,370.1 L359.8,366 L362.8,360.9 L369.4,356.4 L365.8,353 L368.3,350.2 L366.8,346.9 L363.7,330 L365.8,327.8 L364.8,318.1 L366.8,312.7 L362.7,310.7 L358.3,311.9 L351.6,304.6 L364,296.8 L364.5,291.2 L368.3,286.2 L365.7,283 L368.3,279.3 L373.7,276.4 L377.3,271.7 L375.2,268.3 L378.8,263.3 L385.2,259.5 L386.7,255.2 L379.4,251.4 L382.6,244.1 L382.8,237.5 L389.7,233.8 L394.9,235.1 L397.4,232.9 L393.4,227.5 L395.6,221.2 L402.3,220.6 L406.5,216.8 L414.7,213.9 L415.6,209.8 L424.5,203.4 L425.6,198.8 L430.3,197 L431.1,192.3 L428.1,187.6 L431.6,182.1 L430,175.7 L470.9,184.7 L477.3,186.5 L513.4,194.5 L550.6,182.4 L599,166.5 L600.9,171.2 L598.7,175.8 L601.9,186.6 L594,206.6 L585.6,220.1 L578.1,220.7 L577.5,223.3 L587.4,229.1 L587,231.2 L593.9,233.8 L590.2,239.2 L586.8,240.4 L587.2,247.4 L591.7,251.3 L596.3,252.7 L600.7,262.7 L603.8,267.5 L589,267.5 L583.1,275.4 L586.4,280.4 L581.4,284.6 L575.6,286.8 L569.3,291.9 L568.3,297.4 L560.5,297.5 L559.5,303.8 L556.4,306 L560,310.8 L551.6,312.8 L545.8,315.8 L546.9,322.6 L544.9,328.1 L551.8,336.4 L553.4,340.2 L558.8,342.3 L570.3,351.7 L561,358.7 L557.4,363.1 L556.9,371.3 L552.8,368.6 L548.3,377 L536.8,372.4 L532.2,367.8 L522,361.8 L519,363 L514,358.9 L513.6,355.8 L507.7,351.7 L504.5,352.2 L499.6,358 L494.8,356.2 L486.1,356.8 L485.2,361.9 L480.8,365.3 L483.1,370.1 L489.9,378.6 L499.8,387 L502,392.9 L497.2,392.6 L491.5,389.2 L491.6,385.5 L486.3,381.6 L478.5,390.4 L472.6,389.7 L470.7,392.4 L471.8,397.7 L478.5,403 L487.4,406.3 L494.1,397.6 L500.1,401.4 L499.9,406.7 L506.1,408.5 L510.7,411.8 L522.7,412 L535,414.9 L538.1,419.3 L529.3,427.8 L530.3,432.7 L537.8,430.2 L545.3,436.2 L558.2,437.9 L568.8,436.4 L578.7,431.8 L587.4,436.7 L579.2,438.9 L582.4,443 L582.3,448.9 L575.6,453.8 L575.5,456.7 L580.8,461.9 L581.4,465.7 L585.3,469.9 L579.8,472.6 L566.1,475.8 L560.6,484.8 L551.2,491.5 L546.9,497.4 L541.3,500.4 L543.6,504.5 L535.3,506.6 L528.3,510.6 L523.4,511.7 L514.1,522.3 Z M486.9,349.5 L481.9,345.1 L479.2,346.6 L472.2,345.1 L469.5,341.5 L461.7,346.3 L467.8,348.4 L479.8,350.6 L486.9,349.5 Z",
    "TACNA": "M514.1,522.3 L521.4,522.8 L533.3,529.5 L533.2,540.3 L511.4,553.3 L497,552.1 L494.2,555.5 L496.5,561.8 L497,570.1 L502.4,576.9 L501.9,580.3 L495.1,591 L490.6,595.3 L478.8,603.4 L468.9,603.9 L458,608 L442.8,607.1 L432.9,610.7 L421.4,604.3 L399.6,595 L384.8,584.9 L377.5,582.8 L375.7,578.5 L362.9,571.3 L353.5,570.5 L348.8,566.7 L352.8,561.2 L364.9,554.9 L373.8,555.6 L377.4,544.6 L393.3,531.8 L391.5,530.1 L395.5,521.2 L399,517.2 L407.2,516.3 L416.2,512.4 L420.2,506.1 L424.9,505.2 L423.2,493.9 L425.8,485.3 L440.5,479.6 L451.8,482.5 L445.9,490.3 L447.2,494.5 L458.3,493.4 L463.5,499 L469.3,503.1 L470.1,509.1 L490.9,518.7 L497.8,518.1 L504.1,523 L508.3,521.3 L514.1,522.3 Z"
  },
  "svgCoords": {
    "azangaro": {
      "svgX": 452.5,
      "svgY": 324.7,
      "provincia": "AZANGARO"
    },
    "asillo": {
      "svgX": 435.2,
      "svgY": 315.1,
      "provincia": "AZANGARO"
    },
    "ayaviri": {
      "svgX": 409.4,
      "svgY": 322.5,
      "provincia": "MELGAR"
    },
    "huancane": {
      "svgX": 500.6,
      "svgY": 349.2,
      "provincia": "HUANCANE"
    },
    "taraco": {
      "svgX": 485.2,
      "svgY": 356,
      "provincia": "HUANCANE"
    },
    "moho": {
      "svgX": 529.8,
      "svgY": 362.3,
      "provincia": "MOHO"
    },
    "putina": {
      "svgX": 488.9,
      "svgY": 325.2,
      "provincia": "SAN ANTONIO DE PUTINA"
    },
    "macusani": {
      "svgX": 426.7,
      "svgY": 254.8,
      "provincia": "CARABAYA"
    },
    "coasa": {
      "svgX": 472.2,
      "svgY": 249.1,
      "provincia": "CARABAYA"
    },
    "sandia": {
      "svgX": 537,
      "svgY": 276.9,
      "provincia": "SANDIA"
    },
    "sicuani": {
      "svgX": 338.4,
      "svgY": 272.8,
      "provincia": "CANCHIS"
    },
    "santo_tomas": {
      "svgX": 255.6,
      "svgY": 286.3,
      "provincia": "CHUMBIVILCAS"
    },
    "espinar": {
      "svgX": 318.6,
      "svgY": 315.2,
      "provincia": "ESPINAR"
    },
    "livitaca": {
      "svgX": 288.2,
      "svgY": 276,
      "provincia": "CHUMBIVILCAS"
    },
    "ocongate": {
      "svgX": 321.6,
      "svgY": 218.2,
      "provincia": "QUISPICANCHI"
    }
  },
  "viewBox": "0 0 640 540",
  "lakeTiticacaPath": "M 485,355 C 500,345 525,350 545,365 C 565,380 585,410 575,445 C 565,475 540,490 520,480 C 500,470 480,445 475,415 C 470,385 470,365 485,355 Z"
};

export const DROUGHT_ERA5_DATA: Record<string, LocalityData> = {
  "azangaro": {
    "info": {
      "id": "azangaro",
      "distrito": "AZANGARO",
      "departamento": "PUNO",
      "provincia": "AZANGARO",
      "ubigeo": "210201",
      "lat": -14.908,
      "lon": -70.1989,
      "altitud_msnm": 3859,
      "svgX": 452.5,
      "svgY": 324.7
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "azangaro",
          "distrito": "AZANGARO",
          "departamento": "PUNO",
          "provincia": "AZANGARO",
          "lat": -14.908,
          "lon": -70.1989,
          "altitud_msnm": 3859
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 16.2,
        "normalClimatologicaMm": 77.35,
        "anomaliaPorcentual": -79.1,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 16.2 mm frente a una normal de 77.35 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 52.85,
          "limiteEscasoP20": 61.82,
          "limiteLigBajoP40": 71.32,
          "normalMedianaP50": 77.35,
          "limiteAbundanteP60": 86.98,
          "limiteExcesivoP80": 107.92
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 29.8,
            "thresholdP20": 16.3,
            "thresholdP10": 13
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 32.5,
            "thresholdP20": 16.7,
            "thresholdP10": 13.6
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 37.5,
            "thresholdP20": 15.5,
            "thresholdP10": 13.7
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 37.9,
            "thresholdP20": 16.1,
            "thresholdP10": 14
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 40.8,
            "thresholdP20": 18.2,
            "thresholdP10": 15.6
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 40.7,
            "thresholdP20": 20.3,
            "thresholdP10": 15.9
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.1,
            "accumObs": 0.3,
            "accumNorm": 42.3,
            "thresholdP20": 24.1,
            "thresholdP10": 16.8
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 7.9,
            "accumObs": 8.2,
            "accumNorm": 42.7,
            "thresholdP20": 24.9,
            "thresholdP10": 17
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.7,
            "accumObs": 8.9,
            "accumNorm": 43.5,
            "thresholdP20": 24.2,
            "thresholdP10": 16.9
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 46.1,
            "thresholdP20": 26.1,
            "thresholdP10": 19.2
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 46.5,
            "thresholdP20": 28.8,
            "thresholdP10": 19.6
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 50.3,
            "thresholdP20": 28.9,
            "thresholdP10": 21.8
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 52.5,
            "thresholdP20": 27.9,
            "thresholdP10": 21.8
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 56.5,
            "thresholdP20": 28.3,
            "thresholdP10": 22.3
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 55.9,
            "thresholdP20": 31.7,
            "thresholdP10": 22.6
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 8.9,
            "accumNorm": 57.4,
            "thresholdP20": 34.8,
            "thresholdP10": 22.9
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.1,
            "accumObs": 9,
            "accumNorm": 57,
            "thresholdP20": 36.9,
            "thresholdP10": 24.4
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 57.7,
            "thresholdP20": 40.3,
            "thresholdP10": 30.5
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 57.7,
            "thresholdP20": 41.8,
            "thresholdP10": 35
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 58.3,
            "thresholdP20": 46.5,
            "thresholdP10": 35.8
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 59.4,
            "thresholdP20": 46.4,
            "thresholdP10": 41.6
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 60.9,
            "thresholdP20": 46.9,
            "thresholdP10": 43.2
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 66.4,
            "thresholdP20": 49.2,
            "thresholdP10": 43.2
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 68.8,
            "thresholdP20": 50.1,
            "thresholdP10": 41
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 73.9,
            "thresholdP20": 48.6,
            "thresholdP10": 40.6
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 78.6,
            "thresholdP20": 50.9,
            "thresholdP10": 43.9
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 9,
            "accumNorm": 79.7,
            "thresholdP20": 52,
            "thresholdP10": 47.9
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.3,
            "accumObs": 10.3,
            "accumNorm": 80,
            "thresholdP20": 55.3,
            "thresholdP10": 51.3
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.7,
            "accumObs": 13,
            "accumNorm": 82.1,
            "thresholdP20": 58.8,
            "thresholdP10": 54
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.2,
            "accumObs": 16.2,
            "accumNorm": 77.4,
            "thresholdP20": 61.8,
            "thresholdP10": 52.9
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "azangaro",
          "distrito": "AZANGARO",
          "departamento": "PUNO",
          "provincia": "AZANGARO",
          "lat": -14.908,
          "lon": -70.1989,
          "altitud_msnm": 3859
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 54.2,
        "normalClimatologicaMm": 110.15,
        "anomaliaPorcentual": -50.8,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 54.2 mm frente a una normal de 110.15 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 75.52,
          "limiteEscasoP20": 81.76,
          "limiteLigBajoP40": 100.4,
          "normalMedianaP50": 110.15,
          "limiteAbundanteP60": 128.98,
          "limiteExcesivoP80": 141.2
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 13.3,
            "thresholdP20": 4.9,
            "thresholdP10": 4.2
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.2,
            "accumObs": 0.4,
            "accumNorm": 14.8,
            "thresholdP20": 4.7,
            "thresholdP10": 4.4
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 15.6,
            "thresholdP20": 4.9,
            "thresholdP10": 4.4
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 16,
            "thresholdP20": 4.9,
            "thresholdP10": 4.4
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 17.7,
            "thresholdP20": 5.2,
            "thresholdP10": 4.6
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 17.3,
            "thresholdP20": 5.4,
            "thresholdP10": 4.6
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 17,
            "thresholdP20": 6.9,
            "thresholdP10": 5
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 17,
            "thresholdP20": 6.7,
            "thresholdP10": 5
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 18,
            "thresholdP20": 6.9,
            "thresholdP10": 5
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 19.5,
            "thresholdP20": 7.3,
            "thresholdP10": 5.3
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.2,
            "accumObs": 0.6,
            "accumNorm": 19.8,
            "thresholdP20": 7.4,
            "thresholdP10": 5.6
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.4,
            "accumObs": 1,
            "accumNorm": 21.3,
            "thresholdP20": 7.4,
            "thresholdP10": 5.7
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 1.4,
            "accumNorm": 23,
            "thresholdP20": 7.5,
            "thresholdP10": 7
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.8,
            "accumObs": 4.2,
            "accumNorm": 25.8,
            "thresholdP20": 8.4,
            "thresholdP10": 7.3
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 3.3,
            "accumObs": 7.5,
            "accumNorm": 27.4,
            "thresholdP20": 10.8,
            "thresholdP10": 7
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 5.3,
            "accumObs": 12.8,
            "accumNorm": 27.4,
            "thresholdP20": 13.2,
            "thresholdP10": 8.4
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 7.7,
            "accumObs": 20.5,
            "accumNorm": 27.4,
            "thresholdP20": 14.6,
            "thresholdP10": 10.4
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2,
            "accumObs": 22.5,
            "accumNorm": 27.4,
            "thresholdP20": 14.6,
            "thresholdP10": 10.9
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.4,
            "accumObs": 25.9,
            "accumNorm": 28.4,
            "thresholdP20": 15.2,
            "thresholdP10": 10.9
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.8,
            "accumObs": 27.7,
            "accumNorm": 29.5,
            "thresholdP20": 15.9,
            "thresholdP10": 12.7
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 1.3,
            "accumObs": 29,
            "accumNorm": 29.5,
            "thresholdP20": 18.8,
            "thresholdP10": 14.3
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.2,
            "accumObs": 29.2,
            "accumNorm": 29.2,
            "thresholdP20": 21.3,
            "thresholdP10": 14.4
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 29.2,
            "accumNorm": 29.5,
            "thresholdP20": 21.9,
            "thresholdP10": 14.5
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.8,
            "accumObs": 30,
            "accumNorm": 33.8,
            "thresholdP20": 23.4,
            "thresholdP10": 14.5
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 31.3,
            "accumNorm": 35,
            "thresholdP20": 22.9,
            "thresholdP10": 14.5
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.1,
            "accumObs": 31.4,
            "accumNorm": 36.9,
            "thresholdP20": 22.4,
            "thresholdP10": 15.3
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.7,
            "accumObs": 36.1,
            "accumNorm": 37,
            "thresholdP20": 22.1,
            "thresholdP10": 15.9
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1.9,
            "accumObs": 38,
            "accumNorm": 37.6,
            "thresholdP20": 24.1,
            "thresholdP10": 18.1
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 38,
            "accumNorm": 39.7,
            "thresholdP20": 24.8,
            "thresholdP10": 18.2
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 38,
            "accumNorm": 41,
            "thresholdP20": 25.4,
            "thresholdP10": 18.5
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 38.2,
            "accumNorm": 42,
            "thresholdP20": 25.4,
            "thresholdP10": 19.8
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 38.2,
            "accumNorm": 46.6,
            "thresholdP20": 26.5,
            "thresholdP10": 21.8
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 38.2,
            "accumNorm": 46.4,
            "thresholdP20": 28.9,
            "thresholdP10": 22.5
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 38.2,
            "accumNorm": 47.9,
            "thresholdP20": 29.5,
            "thresholdP10": 22.5
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 38.2,
            "accumNorm": 48.1,
            "thresholdP20": 29.7,
            "thresholdP10": 22.6
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 38.2,
            "accumNorm": 52.4,
            "thresholdP20": 30,
            "thresholdP10": 27.5
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.1,
            "accumObs": 38.3,
            "accumNorm": 55.7,
            "thresholdP20": 32.9,
            "thresholdP10": 29
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 7.9,
            "accumObs": 46.2,
            "accumNorm": 56.3,
            "thresholdP20": 34.1,
            "thresholdP10": 30.8
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.7,
            "accumObs": 46.9,
            "accumNorm": 57.7,
            "thresholdP20": 35.9,
            "thresholdP10": 31.1
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 60.7,
            "thresholdP20": 38.3,
            "thresholdP10": 31.8
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 64.9,
            "thresholdP20": 40.9,
            "thresholdP10": 33.4
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 70.2,
            "thresholdP20": 41.3,
            "thresholdP10": 33.4
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 72.9,
            "thresholdP20": 42.5,
            "thresholdP10": 33.5
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 75,
            "thresholdP20": 44.2,
            "thresholdP10": 34.8
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 73,
            "thresholdP20": 48,
            "thresholdP10": 33.9
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 46.9,
            "accumNorm": 74.5,
            "thresholdP20": 47.8,
            "thresholdP10": 40.7
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.1,
            "accumObs": 47,
            "accumNorm": 75.5,
            "thresholdP20": 50.9,
            "thresholdP10": 44.3
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 76.3,
            "thresholdP20": 53.4,
            "thresholdP10": 44.9
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 79.9,
            "thresholdP20": 53.6,
            "thresholdP10": 47.1
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 84.8,
            "thresholdP20": 58.1,
            "thresholdP10": 52.2
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 87.3,
            "thresholdP20": 59.3,
            "thresholdP10": 54.3
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 88.8,
            "thresholdP20": 63.4,
            "thresholdP10": 54.6
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 92.1,
            "thresholdP20": 68.3,
            "thresholdP10": 58.2
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 97,
            "thresholdP20": 68.8,
            "thresholdP10": 59.9
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 98.6,
            "thresholdP20": 69.1,
            "thresholdP10": 61.7
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 99.6,
            "thresholdP20": 69.1,
            "thresholdP10": 64.3
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 101.4,
            "thresholdP20": 71.5,
            "thresholdP10": 66.4
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.3,
            "accumObs": 48.3,
            "accumNorm": 100.6,
            "thresholdP20": 75.4,
            "thresholdP10": 68.7
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.7,
            "accumObs": 51,
            "accumNorm": 103.4,
            "thresholdP20": 79.6,
            "thresholdP10": 70.1
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.2,
            "accumObs": 54.2,
            "accumNorm": 110.2,
            "thresholdP20": 81.8,
            "thresholdP10": 75.5
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "azangaro",
          "distrito": "AZANGARO",
          "departamento": "PUNO",
          "provincia": "AZANGARO",
          "lat": -14.908,
          "lon": -70.1989,
          "altitud_msnm": 3859
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 65.7,
        "normalClimatologicaMm": 124.55,
        "anomaliaPorcentual": -47.3,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 65.7 mm frente a una normal de 124.55 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 77.23,
          "limiteEscasoP20": 88.8,
          "limiteLigBajoP40": 116.54,
          "normalMedianaP50": 124.55,
          "limiteAbundanteP60": 134.12,
          "limiteExcesivoP80": 149.32
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 35.5,
            "thresholdP20": 17,
            "thresholdP10": 11.7
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 34.3,
            "thresholdP20": 15.7,
            "thresholdP10": 10.8
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 34.3,
            "thresholdP20": 16.1,
            "thresholdP10": 10.7
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 33.8,
            "thresholdP20": 16,
            "thresholdP10": 9.7
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 33.9,
            "thresholdP20": 15.2,
            "thresholdP10": 9.7
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 32,
            "thresholdP20": 15.1,
            "thresholdP10": 9.5
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.8,
            "accumObs": 0.8,
            "accumNorm": 30.8,
            "thresholdP20": 13.2,
            "thresholdP10": 9
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 27.1,
            "thresholdP20": 11.7,
            "thresholdP10": 9
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 25.9,
            "thresholdP20": 9.9,
            "thresholdP10": 8.2
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 23.7,
            "thresholdP20": 9.9,
            "thresholdP10": 8.7
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 21,
            "thresholdP20": 9.9,
            "thresholdP10": 8.7
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 20.7,
            "thresholdP20": 9.8,
            "thresholdP10": 8.7
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 20.4,
            "thresholdP20": 9.8,
            "thresholdP10": 8.7
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 19.2,
            "thresholdP20": 10,
            "thresholdP10": 8.1
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 18.5,
            "thresholdP20": 9.7,
            "thresholdP10": 6.8
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 17.4,
            "thresholdP20": 9.2,
            "thresholdP10": 7.2
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 0.8,
            "accumNorm": 16.7,
            "thresholdP20": 9,
            "thresholdP10": 7.1
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 0.6,
            "accumObs": 1.4,
            "accumNorm": 16.5,
            "thresholdP20": 8.8,
            "thresholdP10": 7.3
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.4,
            "accumObs": 1.8,
            "accumNorm": 17.2,
            "thresholdP20": 9.4,
            "thresholdP10": 8.4
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.1,
            "accumObs": 1.9,
            "accumNorm": 17.4,
            "thresholdP20": 9,
            "thresholdP10": 8.3
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 1.9,
            "accumNorm": 17.9,
            "thresholdP20": 9,
            "thresholdP10": 8.4
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 1.9,
            "accumNorm": 20.5,
            "thresholdP20": 8.8,
            "thresholdP10": 8
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 1.9,
            "accumNorm": 20.5,
            "thresholdP20": 8.7,
            "thresholdP10": 7.9
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 1.9,
            "accumNorm": 20.5,
            "thresholdP20": 9.2,
            "thresholdP10": 6.9
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.8,
            "accumObs": 3.7,
            "accumNorm": 20.9,
            "thresholdP20": 9.2,
            "thresholdP10": 8
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 7.7,
            "accumObs": 11.4,
            "accumNorm": 20.2,
            "thresholdP20": 9.4,
            "thresholdP10": 8.1
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0.1,
            "accumObs": 11.5,
            "accumNorm": 19.6,
            "thresholdP20": 9.4,
            "thresholdP10": 7.7
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 11.5,
            "accumNorm": 19.9,
            "thresholdP20": 9.4,
            "thresholdP10": 7
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 11.5,
            "accumNorm": 21,
            "thresholdP20": 9.4,
            "thresholdP10": 6.9
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0,
            "accumObs": 11.5,
            "accumNorm": 21,
            "thresholdP20": 9.3,
            "thresholdP10": 6.9
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.2,
            "accumObs": 11.7,
            "accumNorm": 21.2,
            "thresholdP20": 9.2,
            "thresholdP10": 6.9
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.2,
            "accumObs": 11.9,
            "accumNorm": 20.8,
            "thresholdP20": 9.2,
            "thresholdP10": 6.9
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 23.1,
            "thresholdP20": 9,
            "thresholdP10": 7.2
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 23.5,
            "thresholdP20": 9.1,
            "thresholdP10": 7.3
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 25.8,
            "thresholdP20": 9.1,
            "thresholdP10": 7.2
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 26.4,
            "thresholdP20": 8.8,
            "thresholdP10": 5.3
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 26.5,
            "thresholdP20": 8.8,
            "thresholdP10": 6
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 27,
            "thresholdP20": 8.9,
            "thresholdP10": 6
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 27.3,
            "thresholdP20": 8.9,
            "thresholdP10": 7
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 11.9,
            "accumNorm": 26.9,
            "thresholdP20": 9,
            "thresholdP10": 7.6
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.2,
            "accumObs": 12.1,
            "accumNorm": 26.3,
            "thresholdP20": 10.2,
            "thresholdP10": 7.7
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.4,
            "accumObs": 12.5,
            "accumNorm": 26.7,
            "thresholdP20": 10.5,
            "thresholdP10": 7.7
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 12.9,
            "accumNorm": 29.7,
            "thresholdP20": 13.1,
            "thresholdP10": 8.2
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.8,
            "accumObs": 15.7,
            "accumNorm": 32,
            "thresholdP20": 13.4,
            "thresholdP10": 8
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 3.3,
            "accumObs": 19,
            "accumNorm": 33.3,
            "thresholdP20": 15.3,
            "thresholdP10": 9.1
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 5.3,
            "accumObs": 24.3,
            "accumNorm": 34.3,
            "thresholdP20": 16.4,
            "thresholdP10": 10.4
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 7.7,
            "accumObs": 32,
            "accumNorm": 34.8,
            "thresholdP20": 16.2,
            "thresholdP10": 11.9
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2,
            "accumObs": 34,
            "accumNorm": 35.8,
            "thresholdP20": 16,
            "thresholdP10": 13
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.4,
            "accumObs": 37.4,
            "accumNorm": 36.6,
            "thresholdP20": 16.1,
            "thresholdP10": 14.3
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.8,
            "accumObs": 39.2,
            "accumNorm": 36.7,
            "thresholdP20": 18.4,
            "thresholdP10": 14.4
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 1.3,
            "accumObs": 40.5,
            "accumNorm": 36.7,
            "thresholdP20": 21,
            "thresholdP10": 15
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.2,
            "accumObs": 40.7,
            "accumNorm": 36.9,
            "thresholdP20": 22.5,
            "thresholdP10": 15.1
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 40.7,
            "accumNorm": 36.7,
            "thresholdP20": 23.8,
            "thresholdP10": 15.2
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.8,
            "accumObs": 41.5,
            "accumNorm": 40.4,
            "thresholdP20": 26,
            "thresholdP10": 17.7
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 42.8,
            "accumNorm": 40.7,
            "thresholdP20": 26.4,
            "thresholdP10": 17.8
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.1,
            "accumObs": 42.9,
            "accumNorm": 42.1,
            "thresholdP20": 27.2,
            "thresholdP10": 18.4
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.7,
            "accumObs": 47.6,
            "accumNorm": 40.8,
            "thresholdP20": 27.5,
            "thresholdP10": 18.5
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1.9,
            "accumObs": 49.5,
            "accumNorm": 42.1,
            "thresholdP20": 27.8,
            "thresholdP10": 18.8
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 49.5,
            "accumNorm": 43.8,
            "thresholdP20": 27.8,
            "thresholdP10": 18.8
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 49.5,
            "accumNorm": 45.7,
            "thresholdP20": 28.3,
            "thresholdP10": 19.7
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 49.7,
            "accumNorm": 49.2,
            "thresholdP20": 30.6,
            "thresholdP10": 20
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 49.7,
            "accumNorm": 52,
            "thresholdP20": 30.7,
            "thresholdP10": 24.8
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 49.7,
            "accumNorm": 53.3,
            "thresholdP20": 31.2,
            "thresholdP10": 28.5
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 49.7,
            "accumNorm": 54.2,
            "thresholdP20": 31.6,
            "thresholdP10": 29.2
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 49.7,
            "accumNorm": 54.2,
            "thresholdP20": 31.5,
            "thresholdP10": 29.2
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 49.7,
            "accumNorm": 54.9,
            "thresholdP20": 32.8,
            "thresholdP10": 30.7
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.1,
            "accumObs": 49.8,
            "accumNorm": 58.5,
            "thresholdP20": 35.8,
            "thresholdP10": 30.7
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 7.9,
            "accumObs": 57.7,
            "accumNorm": 58.7,
            "thresholdP20": 36.7,
            "thresholdP10": 31.5
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.7,
            "accumObs": 58.4,
            "accumNorm": 60.1,
            "thresholdP20": 42.2,
            "thresholdP10": 31.6
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 63.3,
            "thresholdP20": 45.3,
            "thresholdP10": 34.7
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 66.7,
            "thresholdP20": 46.4,
            "thresholdP10": 40.5
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 70.8,
            "thresholdP20": 48.1,
            "thresholdP10": 42.5
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 73.9,
            "thresholdP20": 48.9,
            "thresholdP10": 43.3
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 77.7,
            "thresholdP20": 51,
            "thresholdP10": 44.7
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 77.8,
            "thresholdP20": 55.1,
            "thresholdP10": 44.5
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 58.4,
            "accumNorm": 78.9,
            "thresholdP20": 55.5,
            "thresholdP10": 48.7
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.1,
            "accumObs": 58.5,
            "accumNorm": 78.9,
            "thresholdP20": 55.7,
            "thresholdP10": 51.7
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 80.8,
            "thresholdP20": 57.6,
            "thresholdP10": 52.9
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 83.7,
            "thresholdP20": 57.9,
            "thresholdP10": 54.5
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 93.3,
            "thresholdP20": 60,
            "thresholdP10": 56.7
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 94.2,
            "thresholdP20": 63.5,
            "thresholdP10": 57.3
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 94.3,
            "thresholdP20": 68.1,
            "thresholdP10": 58.6
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 100.2,
            "thresholdP20": 71,
            "thresholdP10": 62.2
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 104.6,
            "thresholdP20": 73.8,
            "thresholdP10": 63.9
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 111.2,
            "thresholdP20": 74.8,
            "thresholdP10": 65.5
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 117,
            "thresholdP20": 79.2,
            "thresholdP10": 67.1
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 58.5,
            "accumNorm": 117.8,
            "thresholdP20": 81.5,
            "thresholdP10": 71.9
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.3,
            "accumObs": 59.8,
            "accumNorm": 120.5,
            "thresholdP20": 87.3,
            "thresholdP10": 72.8
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.7,
            "accumObs": 62.5,
            "accumNorm": 123.5,
            "thresholdP20": 88.5,
            "thresholdP10": 72.8
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.2,
            "accumObs": 65.7,
            "accumNorm": 124.6,
            "thresholdP20": 88.8,
            "thresholdP10": 77.2
          }
        ]
      }
    }
  },
  "asillo": {
    "info": {
      "id": "asillo",
      "distrito": "ASILLO",
      "departamento": "PUNO",
      "provincia": "AZANGARO",
      "ubigeo": "210000",
      "lat": -14.7928,
      "lon": -70.3561,
      "altitud_msnm": 3913,
      "svgX": 435.2,
      "svgY": 315.1
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "asillo",
          "distrito": "ASILLO",
          "departamento": "PUNO",
          "provincia": "AZANGARO",
          "lat": -14.7928,
          "lon": -70.3561,
          "altitud_msnm": 3913
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 24.4,
        "normalClimatologicaMm": 91.2,
        "anomaliaPorcentual": -73.2,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 24.4 mm frente a una normal de 91.2 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 52.38,
          "limiteEscasoP20": 59.12,
          "limiteLigBajoP40": 88.56,
          "normalMedianaP50": 91.2,
          "limiteAbundanteP60": 94.34,
          "limiteExcesivoP80": 103.48
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 0.4,
            "accumNorm": 34.1,
            "thresholdP20": 24.1,
            "thresholdP10": 18.4
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 34,
            "thresholdP20": 23.6,
            "thresholdP10": 18.3
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.3,
            "accumObs": 0.7,
            "accumNorm": 36,
            "thresholdP20": 23.5,
            "thresholdP10": 20
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 36.8,
            "thresholdP20": 23.7,
            "thresholdP10": 18.9
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 39.1,
            "thresholdP20": 24.5,
            "thresholdP10": 17.6
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 40.9,
            "thresholdP20": 28.5,
            "thresholdP10": 23.4
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 1.2,
            "accumNorm": 42.1,
            "thresholdP20": 29.1,
            "thresholdP10": 25.1
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 14,
            "accumObs": 15.2,
            "accumNorm": 42.1,
            "thresholdP20": 33.4,
            "thresholdP10": 25.2
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.2,
            "accumObs": 16.4,
            "accumNorm": 43.2,
            "thresholdP20": 34.6,
            "thresholdP10": 23.5
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 47.8,
            "thresholdP20": 34.6,
            "thresholdP10": 25.3
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 50.1,
            "thresholdP20": 33.1,
            "thresholdP10": 25.8
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 55.8,
            "thresholdP20": 35.5,
            "thresholdP10": 26.7
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 57.9,
            "thresholdP20": 34.9,
            "thresholdP10": 27.8
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 60.2,
            "thresholdP20": 35,
            "thresholdP10": 28.5
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 61,
            "thresholdP20": 35.3,
            "thresholdP10": 31.8
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 16.4,
            "accumNorm": 60,
            "thresholdP20": 38.7,
            "thresholdP10": 32.9
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.3,
            "accumObs": 16.7,
            "accumNorm": 62.1,
            "thresholdP20": 40.5,
            "thresholdP10": 32.8
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 64.5,
            "thresholdP20": 46.4,
            "thresholdP10": 33.6
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 63.3,
            "thresholdP20": 47.5,
            "thresholdP10": 42.3
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 66.3,
            "thresholdP20": 46.1,
            "thresholdP10": 43.7
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 69.3,
            "thresholdP20": 47.3,
            "thresholdP10": 45.8
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 72.1,
            "thresholdP20": 50.4,
            "thresholdP10": 46.6
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 76.1,
            "thresholdP20": 53.4,
            "thresholdP10": 46.6
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 75.5,
            "thresholdP20": 54.7,
            "thresholdP10": 45.9
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 84.3,
            "thresholdP20": 54.8,
            "thresholdP10": 49.2
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 16.7,
            "accumNorm": 86.4,
            "thresholdP20": 55.6,
            "thresholdP10": 51.9
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.2,
            "accumObs": 16.9,
            "accumNorm": 86.4,
            "thresholdP20": 57,
            "thresholdP10": 53.8
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.7,
            "accumObs": 18.6,
            "accumNorm": 87.2,
            "thresholdP20": 56.3,
            "thresholdP10": 52.1
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.4,
            "accumObs": 21,
            "accumNorm": 90.4,
            "thresholdP20": 57.7,
            "thresholdP10": 54.2
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.4,
            "accumObs": 24.4,
            "accumNorm": 91.2,
            "thresholdP20": 59.1,
            "thresholdP10": 52.4
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "asillo",
          "distrito": "ASILLO",
          "departamento": "PUNO",
          "provincia": "AZANGARO",
          "lat": -14.7928,
          "lon": -70.3561,
          "altitud_msnm": 3913
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 77.8,
        "normalClimatologicaMm": 126.95,
        "anomaliaPorcentual": -38.7,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 77.8 mm frente a una normal de 126.95 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 81.9,
          "limiteEscasoP20": 89.56,
          "limiteLigBajoP40": 119.94,
          "normalMedianaP50": 126.95,
          "limiteAbundanteP60": 137.52,
          "limiteExcesivoP80": 152.42
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.1,
            "accumObs": 0.1,
            "accumNorm": 22.7,
            "thresholdP20": 10.8,
            "thresholdP10": 8.1
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.8,
            "accumObs": 0.9,
            "accumNorm": 23.1,
            "thresholdP20": 10.7,
            "thresholdP10": 8
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 24,
            "thresholdP20": 10.7,
            "thresholdP10": 8.1
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 24.9,
            "thresholdP20": 10.7,
            "thresholdP10": 9.8
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 25.2,
            "thresholdP20": 11.7,
            "thresholdP10": 10.3
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 25.4,
            "thresholdP20": 12.3,
            "thresholdP10": 10.2
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 24.8,
            "thresholdP20": 12.2,
            "thresholdP10": 9.9
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 26.1,
            "thresholdP20": 12.1,
            "thresholdP10": 9.9
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 24.8,
            "thresholdP20": 12.8,
            "thresholdP10": 9.9
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 24.7,
            "thresholdP20": 13.9,
            "thresholdP10": 10
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.6,
            "accumObs": 1.5,
            "accumNorm": 26.7,
            "thresholdP20": 15.2,
            "thresholdP10": 10
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.7,
            "accumObs": 2.2,
            "accumNorm": 30.2,
            "thresholdP20": 15.8,
            "thresholdP10": 10.1
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 2.6,
            "accumNorm": 31.1,
            "thresholdP20": 15.7,
            "thresholdP10": 11.8
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 8.9,
            "accumObs": 11.5,
            "accumNorm": 33.5,
            "thresholdP20": 15.4,
            "thresholdP10": 13.3
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 5.9,
            "accumObs": 17.4,
            "accumNorm": 35.7,
            "thresholdP20": 15.4,
            "thresholdP10": 13.7
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 6.4,
            "accumObs": 23.8,
            "accumNorm": 35.4,
            "thresholdP20": 18.1,
            "thresholdP10": 15.4
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.6,
            "accumObs": 30.4,
            "accumNorm": 36.9,
            "thresholdP20": 21.2,
            "thresholdP10": 16.3
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.2,
            "accumObs": 32.6,
            "accumNorm": 36.5,
            "thresholdP20": 22.2,
            "thresholdP10": 16.4
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 6.2,
            "accumObs": 38.8,
            "accumNorm": 38.3,
            "thresholdP20": 23,
            "thresholdP10": 16.8
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.9,
            "accumObs": 41.7,
            "accumNorm": 38.4,
            "thresholdP20": 23.4,
            "thresholdP10": 17.5
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 3.1,
            "accumObs": 44.8,
            "accumNorm": 39.4,
            "thresholdP20": 23.8,
            "thresholdP10": 18.8
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.2,
            "accumObs": 45,
            "accumNorm": 39.7,
            "thresholdP20": 26.1,
            "thresholdP10": 19.4
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 45,
            "accumNorm": 40.7,
            "thresholdP20": 25.6,
            "thresholdP10": 20.9
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1,
            "accumObs": 46,
            "accumNorm": 41.2,
            "thresholdP20": 27.6,
            "thresholdP10": 20.9
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.4,
            "accumObs": 47.4,
            "accumNorm": 42.8,
            "thresholdP20": 28.1,
            "thresholdP10": 21
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 47.4,
            "accumNorm": 43.5,
            "thresholdP20": 27.3,
            "thresholdP10": 21.8
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 3.2,
            "accumObs": 50.6,
            "accumNorm": 45.2,
            "thresholdP20": 27.5,
            "thresholdP10": 22.5
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2.8,
            "accumObs": 53.4,
            "accumNorm": 45.3,
            "thresholdP20": 30.4,
            "thresholdP10": 23.6
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 53.4,
            "accumNorm": 48.6,
            "thresholdP20": 31.9,
            "thresholdP10": 23.6
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 53.4,
            "accumNorm": 49.7,
            "thresholdP20": 33,
            "thresholdP10": 24
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 53.8,
            "accumNorm": 51,
            "thresholdP20": 32.8,
            "thresholdP10": 27.1
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 53.8,
            "accumNorm": 56,
            "thresholdP20": 33.6,
            "thresholdP10": 27.7
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.3,
            "accumObs": 54.1,
            "accumNorm": 60.5,
            "thresholdP20": 35.7,
            "thresholdP10": 27.8
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 54.1,
            "accumNorm": 64,
            "thresholdP20": 36,
            "thresholdP10": 27.8
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 54.1,
            "accumNorm": 68.9,
            "thresholdP20": 36.4,
            "thresholdP10": 27.7
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 54.1,
            "accumNorm": 70.2,
            "thresholdP20": 40,
            "thresholdP10": 34.1
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 54.6,
            "accumNorm": 71.8,
            "thresholdP20": 40.2,
            "thresholdP10": 34.7
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 14,
            "accumObs": 68.6,
            "accumNorm": 72.9,
            "thresholdP20": 40.3,
            "thresholdP10": 36.6
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.2,
            "accumObs": 69.8,
            "accumNorm": 73.8,
            "thresholdP20": 46.2,
            "thresholdP10": 36.9
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 77.1,
            "thresholdP20": 49.7,
            "thresholdP10": 37.3
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 77.4,
            "thresholdP20": 50.4,
            "thresholdP10": 38.8
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 78.3,
            "thresholdP20": 57.7,
            "thresholdP10": 41.8
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 80.9,
            "thresholdP20": 58.8,
            "thresholdP10": 44.7
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 80.9,
            "thresholdP20": 58.1,
            "thresholdP10": 45.6
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 82.3,
            "thresholdP20": 60.2,
            "thresholdP10": 47.4
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 81.8,
            "thresholdP20": 61,
            "thresholdP10": 48
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.3,
            "accumObs": 70.1,
            "accumNorm": 82.4,
            "thresholdP20": 66.4,
            "thresholdP10": 48.5
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 86.4,
            "thresholdP20": 66.5,
            "thresholdP10": 53.8
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 92.1,
            "thresholdP20": 67,
            "thresholdP10": 57.9
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 96.6,
            "thresholdP20": 69.7,
            "thresholdP10": 61
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 97.6,
            "thresholdP20": 71.4,
            "thresholdP10": 61.4
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 101.2,
            "thresholdP20": 75,
            "thresholdP10": 63.6
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 109.9,
            "thresholdP20": 77.8,
            "thresholdP10": 67.4
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 115.6,
            "thresholdP20": 78.6,
            "thresholdP10": 67.4
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 113.3,
            "thresholdP20": 78.8,
            "thresholdP10": 67.8
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 70.1,
            "accumNorm": 120.2,
            "thresholdP20": 79.9,
            "thresholdP10": 68.4
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.2,
            "accumObs": 70.3,
            "accumNorm": 124.1,
            "thresholdP20": 80.9,
            "thresholdP10": 70.3
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.7,
            "accumObs": 72,
            "accumNorm": 124.4,
            "thresholdP20": 82.7,
            "thresholdP10": 78.2
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.4,
            "accumObs": 74.4,
            "accumNorm": 126.2,
            "thresholdP20": 85.4,
            "thresholdP10": 80.3
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.4,
            "accumObs": 77.8,
            "accumNorm": 127,
            "thresholdP20": 89.6,
            "thresholdP10": 81.9
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "asillo",
          "distrito": "ASILLO",
          "departamento": "PUNO",
          "provincia": "AZANGARO",
          "lat": -14.7928,
          "lon": -70.3561,
          "altitud_msnm": 3913
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 92.1,
        "normalClimatologicaMm": 143.4,
        "anomaliaPorcentual": -35.8,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 90 días se registró una lluvia escasa (-35.8% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 90.45,
          "limiteEscasoP20": 105.16,
          "limiteLigBajoP40": 136.8,
          "normalMedianaP50": 143.4,
          "limiteAbundanteP60": 146.52,
          "limiteExcesivoP80": 166.8
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 38.9,
            "thresholdP20": 28.3,
            "thresholdP10": 19.6
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 37.7,
            "thresholdP20": 26.3,
            "thresholdP10": 19.2
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 37.6,
            "thresholdP20": 27,
            "thresholdP10": 17.2
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 37.1,
            "thresholdP20": 26.1,
            "thresholdP10": 17
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 36.7,
            "thresholdP20": 21.5,
            "thresholdP10": 17
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 35.1,
            "thresholdP20": 21.3,
            "thresholdP10": 17
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 1,
            "accumObs": 1,
            "accumNorm": 34.4,
            "thresholdP20": 20,
            "thresholdP10": 17
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0.1,
            "accumObs": 1.1,
            "accumNorm": 32.8,
            "thresholdP20": 18.8,
            "thresholdP10": 16.2
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 31.6,
            "thresholdP20": 17.1,
            "thresholdP10": 14.6
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 30.8,
            "thresholdP20": 17.1,
            "thresholdP10": 14
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 29.8,
            "thresholdP20": 17.1,
            "thresholdP10": 13.1
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 28,
            "thresholdP20": 16.8,
            "thresholdP10": 12.7
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 27,
            "thresholdP20": 18.2,
            "thresholdP10": 12.3
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 27.2,
            "thresholdP20": 18.6,
            "thresholdP10": 14.2
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 27.2,
            "thresholdP20": 19,
            "thresholdP10": 14.2
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 26.8,
            "thresholdP20": 19.2,
            "thresholdP10": 14.2
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 1.1,
            "accumNorm": 26.2,
            "thresholdP20": 16.9,
            "thresholdP10": 14.2
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 0.3,
            "accumObs": 1.4,
            "accumNorm": 24.9,
            "thresholdP20": 16.7,
            "thresholdP10": 13.3
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.5,
            "accumObs": 1.9,
            "accumNorm": 24.5,
            "thresholdP20": 18,
            "thresholdP10": 13.6
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.4,
            "accumObs": 2.3,
            "accumNorm": 24.2,
            "thresholdP20": 18,
            "thresholdP10": 14
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 2.3,
            "accumNorm": 26.1,
            "thresholdP20": 18.2,
            "thresholdP10": 14.1
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0.1,
            "accumObs": 2.4,
            "accumNorm": 26.8,
            "thresholdP20": 17.2,
            "thresholdP10": 14.1
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 2.4,
            "accumNorm": 26.7,
            "thresholdP20": 16.5,
            "thresholdP10": 14.3
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 2.4,
            "accumNorm": 26.8,
            "thresholdP20": 16.5,
            "thresholdP10": 14.4
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.6,
            "accumObs": 4,
            "accumNorm": 27.1,
            "thresholdP20": 18.1,
            "thresholdP10": 14.1
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 9.7,
            "accumObs": 13.7,
            "accumNorm": 27.2,
            "thresholdP20": 18.2,
            "thresholdP10": 14
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 13.7,
            "accumNorm": 27.7,
            "thresholdP20": 17.9,
            "thresholdP10": 13.9
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 13.7,
            "accumNorm": 28.6,
            "thresholdP20": 17.7,
            "thresholdP10": 14
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 13.7,
            "accumNorm": 28.7,
            "thresholdP20": 17.7,
            "thresholdP10": 13.9
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.6,
            "accumObs": 14.3,
            "accumNorm": 29,
            "thresholdP20": 17.7,
            "thresholdP10": 14.2
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.1,
            "accumObs": 14.4,
            "accumNorm": 29,
            "thresholdP20": 17.4,
            "thresholdP10": 14.3
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.8,
            "accumObs": 15.2,
            "accumNorm": 31.2,
            "thresholdP20": 17.1,
            "thresholdP10": 15.5
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 34.6,
            "thresholdP20": 16.5,
            "thresholdP10": 15.6
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 35.4,
            "thresholdP20": 16.7,
            "thresholdP10": 14.8
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 38,
            "thresholdP20": 16.7,
            "thresholdP10": 14.7
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 38.4,
            "thresholdP20": 15.7,
            "thresholdP10": 11.9
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 38.4,
            "thresholdP20": 15.7,
            "thresholdP10": 11.8
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 38.2,
            "thresholdP20": 15.7,
            "thresholdP10": 12.8
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 39,
            "thresholdP20": 15.8,
            "thresholdP10": 12.7
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 38.9,
            "thresholdP20": 15.8,
            "thresholdP10": 12.8
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.6,
            "accumObs": 15.8,
            "accumNorm": 38.9,
            "thresholdP20": 16.5,
            "thresholdP10": 15.5
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.7,
            "accumObs": 16.5,
            "accumNorm": 39.8,
            "thresholdP20": 17.9,
            "thresholdP10": 15.6
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 16.9,
            "accumNorm": 40.3,
            "thresholdP20": 18.6,
            "thresholdP10": 16.1
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 8.9,
            "accumObs": 25.8,
            "accumNorm": 41.5,
            "thresholdP20": 19.6,
            "thresholdP10": 16.2
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 5.9,
            "accumObs": 31.7,
            "accumNorm": 42.6,
            "thresholdP20": 20.6,
            "thresholdP10": 16.4
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 6.4,
            "accumObs": 38.1,
            "accumNorm": 43.8,
            "thresholdP20": 23.2,
            "thresholdP10": 20.4
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.6,
            "accumObs": 44.7,
            "accumNorm": 45.2,
            "thresholdP20": 25.5,
            "thresholdP10": 19.3
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.2,
            "accumObs": 46.9,
            "accumNorm": 45.7,
            "thresholdP20": 25.5,
            "thresholdP10": 20.7
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 6.2,
            "accumObs": 53.1,
            "accumNorm": 46.3,
            "thresholdP20": 25.9,
            "thresholdP10": 21.1
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.9,
            "accumObs": 56,
            "accumNorm": 48.6,
            "thresholdP20": 26.8,
            "thresholdP10": 22.5
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 3.1,
            "accumObs": 59.1,
            "accumNorm": 50.3,
            "thresholdP20": 26.9,
            "thresholdP10": 22.8
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.2,
            "accumObs": 59.3,
            "accumNorm": 52.7,
            "thresholdP20": 28.6,
            "thresholdP10": 23.1
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 59.3,
            "accumNorm": 53.3,
            "thresholdP20": 29.2,
            "thresholdP10": 23.9
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1,
            "accumObs": 60.3,
            "accumNorm": 53.1,
            "thresholdP20": 31.4,
            "thresholdP10": 24.8
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.4,
            "accumObs": 61.7,
            "accumNorm": 53.5,
            "thresholdP20": 34,
            "thresholdP10": 24.8
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 61.7,
            "accumNorm": 53.4,
            "thresholdP20": 34.2,
            "thresholdP10": 25.5
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 3.2,
            "accumObs": 64.9,
            "accumNorm": 54.2,
            "thresholdP20": 34.7,
            "thresholdP10": 27.5
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2.8,
            "accumObs": 67.7,
            "accumNorm": 57.4,
            "thresholdP20": 35.6,
            "thresholdP10": 29.8
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 67.7,
            "accumNorm": 60.4,
            "thresholdP20": 37.2,
            "thresholdP10": 29.8
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 67.7,
            "accumNorm": 63,
            "thresholdP20": 40.9,
            "thresholdP10": 29.4
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 68.1,
            "accumNorm": 62.9,
            "thresholdP20": 41.1,
            "thresholdP10": 30
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 68.1,
            "accumNorm": 64.6,
            "thresholdP20": 41.2,
            "thresholdP10": 32.5
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.3,
            "accumObs": 68.4,
            "accumNorm": 67.8,
            "thresholdP20": 41.9,
            "thresholdP10": 35.4
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 68.4,
            "accumNorm": 70.3,
            "thresholdP20": 42.7,
            "thresholdP10": 36.5
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 68.4,
            "accumNorm": 73.3,
            "thresholdP20": 43.1,
            "thresholdP10": 36.5
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 68.4,
            "accumNorm": 77.6,
            "thresholdP20": 44.4,
            "thresholdP10": 37.7
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 68.9,
            "accumNorm": 79.3,
            "thresholdP20": 47.4,
            "thresholdP10": 37.6
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 14,
            "accumObs": 82.9,
            "accumNorm": 79.4,
            "thresholdP20": 49.5,
            "thresholdP10": 37.8
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.2,
            "accumObs": 84.1,
            "accumNorm": 80,
            "thresholdP20": 55,
            "thresholdP10": 37.9
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 82.4,
            "thresholdP20": 55.9,
            "thresholdP10": 40.6
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 83,
            "thresholdP20": 57.7,
            "thresholdP10": 46.5
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 85,
            "thresholdP20": 64.4,
            "thresholdP10": 50.9
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 87.4,
            "thresholdP20": 64.7,
            "thresholdP10": 53
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 83.3,
            "thresholdP20": 64.7,
            "thresholdP10": 54
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 92.3,
            "thresholdP20": 65.5,
            "thresholdP10": 55.9
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 84.1,
            "accumNorm": 94.1,
            "thresholdP20": 68.5,
            "thresholdP10": 56.2
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.3,
            "accumObs": 84.4,
            "accumNorm": 97,
            "thresholdP20": 71.8,
            "thresholdP10": 56.9
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 97.8,
            "thresholdP20": 71.8,
            "thresholdP10": 61.8
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 100,
            "thresholdP20": 74.7,
            "thresholdP10": 65.9
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 106.3,
            "thresholdP20": 76.7,
            "thresholdP10": 66.5
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 108.7,
            "thresholdP20": 77.6,
            "thresholdP10": 67.2
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 115.1,
            "thresholdP20": 82.4,
            "thresholdP10": 68.5
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 117.4,
            "thresholdP20": 86.8,
            "thresholdP10": 69.4
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 121.9,
            "thresholdP20": 92.7,
            "thresholdP10": 69.6
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 128.4,
            "thresholdP20": 96.9,
            "thresholdP10": 72.9
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 84.4,
            "accumNorm": 132.6,
            "thresholdP20": 97.4,
            "thresholdP10": 75.8
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.2,
            "accumObs": 84.6,
            "accumNorm": 138.4,
            "thresholdP20": 98.8,
            "thresholdP10": 76.5
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.7,
            "accumObs": 86.3,
            "accumNorm": 137.4,
            "thresholdP20": 99.3,
            "thresholdP10": 83.2
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.4,
            "accumObs": 88.7,
            "accumNorm": 140.6,
            "thresholdP20": 100.2,
            "thresholdP10": 88.8
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.4,
            "accumObs": 92.1,
            "accumNorm": 143.4,
            "thresholdP20": 105.2,
            "thresholdP10": 90.5
          }
        ]
      }
    }
  },
  "ayaviri": {
    "info": {
      "id": "ayaviri",
      "distrito": "AYAVIRI",
      "departamento": "PUNO",
      "provincia": "MELGAR",
      "ubigeo": "210000",
      "lat": -14.88194,
      "lon": -70.59,
      "altitud_msnm": 3907,
      "svgX": 409.4,
      "svgY": 322.5
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "ayaviri",
          "distrito": "AYAVIRI",
          "departamento": "PUNO",
          "provincia": "MELGAR",
          "lat": -14.88194,
          "lon": -70.59,
          "altitud_msnm": 3907
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 20,
        "normalClimatologicaMm": 84.8,
        "anomaliaPorcentual": -76.4,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 20 mm frente a una normal de 84.8 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 57.99,
          "limiteEscasoP20": 62.7,
          "limiteLigBajoP40": 78.88,
          "normalMedianaP50": 84.8,
          "limiteAbundanteP60": 90.18,
          "limiteExcesivoP80": 104.54
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 31.9,
            "thresholdP20": 17.1,
            "thresholdP10": 15
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 36.4,
            "thresholdP20": 17.3,
            "thresholdP10": 16.6
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 39,
            "thresholdP20": 17,
            "thresholdP10": 16.1
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 39.8,
            "thresholdP20": 16.8,
            "thresholdP10": 15.9
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 43.4,
            "thresholdP20": 18.6,
            "thresholdP10": 15.5
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 41.9,
            "thresholdP20": 19.6,
            "thresholdP10": 16.8
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 0.5,
            "accumNorm": 41.8,
            "thresholdP20": 21.9,
            "thresholdP10": 16.9
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 6.6,
            "accumObs": 7.1,
            "accumNorm": 44.5,
            "thresholdP20": 22.6,
            "thresholdP10": 19
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.4,
            "accumObs": 7.5,
            "accumNorm": 47.7,
            "thresholdP20": 27,
            "thresholdP10": 19.4
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 48.3,
            "thresholdP20": 26.9,
            "thresholdP10": 18.5
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 51.1,
            "thresholdP20": 29.4,
            "thresholdP10": 18.6
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 56,
            "thresholdP20": 29.4,
            "thresholdP10": 19.8
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 55.7,
            "thresholdP20": 28,
            "thresholdP10": 19.9
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 57.3,
            "thresholdP20": 29,
            "thresholdP10": 19.9
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 58.9,
            "thresholdP20": 33.7,
            "thresholdP10": 22.6
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 55.6,
            "thresholdP20": 35.4,
            "thresholdP10": 24.5
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 60.7,
            "thresholdP20": 39.9,
            "thresholdP10": 23.9
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 60.4,
            "thresholdP20": 41.3,
            "thresholdP10": 30.6
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 58.9,
            "thresholdP20": 42.7,
            "thresholdP10": 34.9
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 59.3,
            "thresholdP20": 43.3,
            "thresholdP10": 37.9
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 59.3,
            "thresholdP20": 47.1,
            "thresholdP10": 39
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 59.2,
            "thresholdP20": 48.8,
            "thresholdP10": 38.7
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 66.2,
            "thresholdP20": 51.5,
            "thresholdP10": 38.9
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 74.1,
            "thresholdP20": 52.8,
            "thresholdP10": 40.6
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 76.4,
            "thresholdP20": 52.4,
            "thresholdP10": 46.2
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 75.3,
            "thresholdP20": 53.6,
            "thresholdP10": 50.9
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 7.5,
            "accumNorm": 77.7,
            "thresholdP20": 58.8,
            "thresholdP10": 50.8
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 3,
            "accumObs": 10.5,
            "accumNorm": 78.3,
            "thresholdP20": 61.9,
            "thresholdP10": 51.2
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.1,
            "accumObs": 14.6,
            "accumNorm": 83,
            "thresholdP20": 62,
            "thresholdP10": 53.8
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5.4,
            "accumObs": 20,
            "accumNorm": 84.8,
            "thresholdP20": 62.7,
            "thresholdP10": 58
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "ayaviri",
          "distrito": "AYAVIRI",
          "departamento": "PUNO",
          "provincia": "MELGAR",
          "lat": -14.88194,
          "lon": -70.59,
          "altitud_msnm": 3907
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 58.5,
        "normalClimatologicaMm": 118.85,
        "anomaliaPorcentual": -50.8,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 58.5 mm frente a una normal de 118.85 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 79.1,
          "limiteEscasoP20": 90.82,
          "limiteLigBajoP40": 106.64,
          "normalMedianaP50": 118.85,
          "limiteAbundanteP60": 127.76,
          "limiteExcesivoP80": 151.7
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.3,
            "accumObs": 0.3,
            "accumNorm": 14.6,
            "thresholdP20": 4.7,
            "thresholdP10": 3.8
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.9,
            "accumObs": 1.2,
            "accumNorm": 15.9,
            "thresholdP20": 4.5,
            "thresholdP10": 3.5
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 16.3,
            "thresholdP20": 4.7,
            "thresholdP10": 3.8
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 16.9,
            "thresholdP20": 4.8,
            "thresholdP10": 3.8
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 18.7,
            "thresholdP20": 4.8,
            "thresholdP10": 3.8
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 18.4,
            "thresholdP20": 4.7,
            "thresholdP10": 3.8
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 18.2,
            "thresholdP20": 5,
            "thresholdP10": 4
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 18.7,
            "thresholdP20": 5.5,
            "thresholdP10": 4.4
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 19.7,
            "thresholdP20": 5.5,
            "thresholdP10": 4.5
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 19.5,
            "thresholdP20": 5.6,
            "thresholdP10": 4.5
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 18.9,
            "thresholdP20": 6.6,
            "thresholdP10": 5.4
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 21.1,
            "thresholdP20": 7.9,
            "thresholdP10": 5.5
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 1.6,
            "accumNorm": 22.4,
            "thresholdP20": 9.3,
            "thresholdP10": 6.8
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.6,
            "accumObs": 4.2,
            "accumNorm": 24.8,
            "thresholdP20": 10.7,
            "thresholdP10": 7
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.9,
            "accumObs": 7.1,
            "accumNorm": 26.2,
            "thresholdP20": 11.6,
            "thresholdP10": 6.5
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.7,
            "accumObs": 11.8,
            "accumNorm": 27,
            "thresholdP20": 15.3,
            "thresholdP10": 7.5
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.2,
            "accumObs": 18,
            "accumNorm": 27.5,
            "thresholdP20": 15.4,
            "thresholdP10": 7.9
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.5,
            "accumObs": 20.5,
            "accumNorm": 27.5,
            "thresholdP20": 15.6,
            "thresholdP10": 9.7
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.1,
            "accumObs": 23.6,
            "accumNorm": 28.1,
            "thresholdP20": 15.7,
            "thresholdP10": 10.8
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.8,
            "accumObs": 25.4,
            "accumNorm": 28.7,
            "thresholdP20": 16.1,
            "thresholdP10": 12.2
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 1.1,
            "accumObs": 26.5,
            "accumNorm": 28.4,
            "thresholdP20": 16.1,
            "thresholdP10": 14.6
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.1,
            "accumObs": 26.6,
            "accumNorm": 29.2,
            "thresholdP20": 18.5,
            "thresholdP10": 15.1
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 26.6,
            "accumNorm": 29.8,
            "thresholdP20": 20.3,
            "thresholdP10": 15.1
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.9,
            "accumObs": 27.5,
            "accumNorm": 31.6,
            "thresholdP20": 24.9,
            "thresholdP10": 15
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 3.2,
            "accumObs": 30.7,
            "accumNorm": 32.3,
            "thresholdP20": 25.7,
            "thresholdP10": 15.2
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.2,
            "accumObs": 30.9,
            "accumNorm": 35.1,
            "thresholdP20": 25.8,
            "thresholdP10": 15.3
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 5.3,
            "accumObs": 36.2,
            "accumNorm": 34.6,
            "thresholdP20": 26,
            "thresholdP10": 15.3
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2.3,
            "accumObs": 38.5,
            "accumNorm": 34.2,
            "thresholdP20": 25.1,
            "thresholdP10": 19.5
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 36.2,
            "thresholdP20": 25,
            "thresholdP10": 19.9
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 38.1,
            "thresholdP20": 25.2,
            "thresholdP10": 19.9
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 40.9,
            "thresholdP20": 25.7,
            "thresholdP10": 20.3
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 46.8,
            "thresholdP20": 26.3,
            "thresholdP10": 21.5
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 49.1,
            "thresholdP20": 28,
            "thresholdP10": 22.8
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 50,
            "thresholdP20": 28.5,
            "thresholdP10": 23.1
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 51.4,
            "thresholdP20": 28.3,
            "thresholdP10": 23.1
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 38.5,
            "accumNorm": 53.6,
            "thresholdP20": 29.6,
            "thresholdP10": 24.8
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 39,
            "accumNorm": 58.5,
            "thresholdP20": 30.3,
            "thresholdP10": 27.7
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 6.6,
            "accumObs": 45.6,
            "accumNorm": 59.5,
            "thresholdP20": 31.1,
            "thresholdP10": 28.3
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.4,
            "accumObs": 46,
            "accumNorm": 61.8,
            "thresholdP20": 35.5,
            "thresholdP10": 30.9
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 64.5,
            "thresholdP20": 40.9,
            "thresholdP10": 30.9
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 69.5,
            "thresholdP20": 41.9,
            "thresholdP10": 34.7
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 72.2,
            "thresholdP20": 43,
            "thresholdP10": 34.7
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 76.1,
            "thresholdP20": 44.6,
            "thresholdP10": 34.2
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 76.4,
            "thresholdP20": 45.1,
            "thresholdP10": 34.9
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 75.7,
            "thresholdP20": 46.2,
            "thresholdP10": 33.8
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 76.3,
            "thresholdP20": 47,
            "thresholdP10": 40.2
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 78.9,
            "thresholdP20": 50.1,
            "thresholdP10": 41.6
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 84.3,
            "thresholdP20": 53.3,
            "thresholdP10": 42.4
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 83.4,
            "thresholdP20": 57.3,
            "thresholdP10": 45.7
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 86.4,
            "thresholdP20": 58.3,
            "thresholdP10": 46.9
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 86.7,
            "thresholdP20": 60.3,
            "thresholdP10": 53.6
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 86.8,
            "thresholdP20": 63.9,
            "thresholdP10": 56.2
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 96.8,
            "thresholdP20": 67.3,
            "thresholdP10": 59.3
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 101.6,
            "thresholdP20": 70.5,
            "thresholdP10": 64.2
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 104.7,
            "thresholdP20": 72.2,
            "thresholdP10": 65.9
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 104.3,
            "thresholdP20": 77.3,
            "thresholdP10": 69.5
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 46,
            "accumNorm": 104.7,
            "thresholdP20": 79.1,
            "thresholdP10": 71.4
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 3,
            "accumObs": 49,
            "accumNorm": 109.3,
            "thresholdP20": 81.5,
            "thresholdP10": 75.3
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.1,
            "accumObs": 53.1,
            "accumNorm": 116.3,
            "thresholdP20": 89.9,
            "thresholdP10": 77.4
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5.4,
            "accumObs": 58.5,
            "accumNorm": 118.9,
            "thresholdP20": 90.8,
            "thresholdP10": 79.1
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "ayaviri",
          "distrito": "AYAVIRI",
          "departamento": "PUNO",
          "provincia": "MELGAR",
          "lat": -14.88194,
          "lon": -70.59,
          "altitud_msnm": 3907
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 68.1,
        "normalClimatologicaMm": 126.85,
        "anomaliaPorcentual": -46.3,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 68.1 mm frente a una normal de 126.85 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 84.93,
          "limiteEscasoP20": 94.92,
          "limiteLigBajoP40": 118.48,
          "normalMedianaP50": 126.85,
          "limiteAbundanteP60": 139.06,
          "limiteExcesivoP80": 158.26
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 35.8,
            "thresholdP20": 17.7,
            "thresholdP10": 15
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 34,
            "thresholdP20": 17.2,
            "thresholdP10": 14.3
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 33.1,
            "thresholdP20": 16.2,
            "thresholdP10": 14.3
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 32.5,
            "thresholdP20": 16.4,
            "thresholdP10": 13.3
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 31.8,
            "thresholdP20": 15.8,
            "thresholdP10": 11.7
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 30.4,
            "thresholdP20": 15,
            "thresholdP10": 11.6
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.1,
            "accumObs": 0.1,
            "accumNorm": 28.6,
            "thresholdP20": 12.4,
            "thresholdP10": 9.8
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 27,
            "thresholdP20": 11.9,
            "thresholdP10": 8.4
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 26.4,
            "thresholdP20": 10.5,
            "thresholdP10": 8.4
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 25.8,
            "thresholdP20": 10.5,
            "thresholdP10": 9.1
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 24.7,
            "thresholdP20": 10.5,
            "thresholdP10": 9
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 23.9,
            "thresholdP20": 10.4,
            "thresholdP10": 9
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 22.7,
            "thresholdP20": 10.2,
            "thresholdP10": 8.3
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 21.5,
            "thresholdP20": 9.9,
            "thresholdP10": 8.3
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 20.5,
            "thresholdP20": 8.9,
            "thresholdP10": 7.5
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 18,
            "thresholdP20": 8.4,
            "thresholdP10": 7.6
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 17.9,
            "thresholdP20": 8.3,
            "thresholdP10": 7.3
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 0.8,
            "accumObs": 0.9,
            "accumNorm": 17.9,
            "thresholdP20": 8.2,
            "thresholdP10": 7.2
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.4,
            "accumObs": 1.3,
            "accumNorm": 17.9,
            "thresholdP20": 8.8,
            "thresholdP10": 6.9
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 17.9,
            "thresholdP20": 8.8,
            "thresholdP10": 6.5
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 18.1,
            "thresholdP20": 8.8,
            "thresholdP10": 6.5
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 19.7,
            "thresholdP20": 8.8,
            "thresholdP10": 6.4
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 19.4,
            "thresholdP20": 8.8,
            "thresholdP10": 6.8
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 19.8,
            "thresholdP20": 8,
            "thresholdP10": 7
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.4,
            "accumObs": 2.7,
            "accumNorm": 20.8,
            "thresholdP20": 8.3,
            "thresholdP10": 5.8
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 6.9,
            "accumObs": 9.6,
            "accumNorm": 20.3,
            "thresholdP20": 8,
            "thresholdP10": 5.8
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 9.6,
            "accumNorm": 17.3,
            "thresholdP20": 8.5,
            "thresholdP10": 5.8
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 9.6,
            "accumNorm": 18,
            "thresholdP20": 9.8,
            "thresholdP10": 5.8
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 9.6,
            "accumNorm": 20.6,
            "thresholdP20": 8.9,
            "thresholdP10": 5.7
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0,
            "accumObs": 9.6,
            "accumNorm": 20.7,
            "thresholdP20": 8.3,
            "thresholdP10": 5.6
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.3,
            "accumObs": 9.9,
            "accumNorm": 21.8,
            "thresholdP20": 8.4,
            "thresholdP10": 5.6
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.9,
            "accumObs": 10.8,
            "accumNorm": 21.8,
            "thresholdP20": 8.4,
            "thresholdP10": 5.6
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 23.5,
            "thresholdP20": 8.3,
            "thresholdP10": 5.4
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 24.1,
            "thresholdP20": 8.3,
            "thresholdP10": 4.9
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 26.5,
            "thresholdP20": 8.3,
            "thresholdP10": 4.9
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.2,
            "thresholdP20": 5.7,
            "thresholdP10": 4.5
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.5,
            "thresholdP20": 6.3,
            "thresholdP10": 4.5
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.5,
            "thresholdP20": 7,
            "thresholdP10": 4.8
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.7,
            "thresholdP20": 6.9,
            "thresholdP10": 5.1
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.4,
            "thresholdP20": 7.1,
            "thresholdP10": 5.1
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.4,
            "thresholdP20": 9.4,
            "thresholdP10": 5.5
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 27.6,
            "thresholdP20": 10.6,
            "thresholdP10": 5.7
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 11.2,
            "accumNorm": 28.8,
            "thresholdP20": 11.8,
            "thresholdP10": 7.2
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.6,
            "accumObs": 13.8,
            "accumNorm": 31.4,
            "thresholdP20": 13.4,
            "thresholdP10": 7.4
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.9,
            "accumObs": 16.7,
            "accumNorm": 31.5,
            "thresholdP20": 14.8,
            "thresholdP10": 9.8
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.7,
            "accumObs": 21.4,
            "accumNorm": 31.5,
            "thresholdP20": 18,
            "thresholdP10": 10.3
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.2,
            "accumObs": 27.6,
            "accumNorm": 31.7,
            "thresholdP20": 19,
            "thresholdP10": 10.4
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.5,
            "accumObs": 30.1,
            "accumNorm": 33.4,
            "thresholdP20": 18.4,
            "thresholdP10": 10.8
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.1,
            "accumObs": 33.2,
            "accumNorm": 35,
            "thresholdP20": 18.5,
            "thresholdP10": 11.1
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.8,
            "accumObs": 35,
            "accumNorm": 35.2,
            "thresholdP20": 19,
            "thresholdP10": 12.4
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 1.1,
            "accumObs": 36.1,
            "accumNorm": 35.2,
            "thresholdP20": 19.6,
            "thresholdP10": 14.6
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.1,
            "accumObs": 36.2,
            "accumNorm": 35.8,
            "thresholdP20": 22.9,
            "thresholdP10": 15.7
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 36.2,
            "accumNorm": 35.7,
            "thresholdP20": 23.2,
            "thresholdP10": 16.8
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.9,
            "accumObs": 37.1,
            "accumNorm": 36.5,
            "thresholdP20": 25.4,
            "thresholdP10": 19.6
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 3.2,
            "accumObs": 40.3,
            "accumNorm": 37.3,
            "thresholdP20": 26.3,
            "thresholdP10": 20.7
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.2,
            "accumObs": 40.5,
            "accumNorm": 39.3,
            "thresholdP20": 26.3,
            "thresholdP10": 21.3
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 5.3,
            "accumObs": 45.8,
            "accumNorm": 39.2,
            "thresholdP20": 26.5,
            "thresholdP10": 21.4
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2.3,
            "accumObs": 48.1,
            "accumNorm": 40.3,
            "thresholdP20": 29.7,
            "thresholdP10": 21.8
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 41.2,
            "thresholdP20": 30.6,
            "thresholdP10": 21.8
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 43.1,
            "thresholdP20": 31.5,
            "thresholdP10": 21.8
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 45.3,
            "thresholdP20": 32,
            "thresholdP10": 22.3
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 49.4,
            "thresholdP20": 31.8,
            "thresholdP10": 22.3
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 49.9,
            "thresholdP20": 32.3,
            "thresholdP10": 23.6
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 52.6,
            "thresholdP20": 32.8,
            "thresholdP10": 23.6
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 54.1,
            "thresholdP20": 32.8,
            "thresholdP10": 23.6
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 56.7,
            "thresholdP20": 32.9,
            "thresholdP10": 26.5
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 48.6,
            "accumNorm": 61.7,
            "thresholdP20": 35.5,
            "thresholdP10": 28.9
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 6.6,
            "accumObs": 55.2,
            "accumNorm": 62.7,
            "thresholdP20": 36.4,
            "thresholdP10": 30.7
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.4,
            "accumObs": 55.6,
            "accumNorm": 63,
            "thresholdP20": 38.9,
            "thresholdP10": 34.9
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 67,
            "thresholdP20": 45.6,
            "thresholdP10": 35.2
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 71.6,
            "thresholdP20": 45.9,
            "thresholdP10": 36.6
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 77.3,
            "thresholdP20": 47.1,
            "thresholdP10": 40
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 80.2,
            "thresholdP20": 47.5,
            "thresholdP10": 44.5
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 80.2,
            "thresholdP20": 49.2,
            "thresholdP10": 45.8
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 80.2,
            "thresholdP20": 51.2,
            "thresholdP10": 45.8
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 80.2,
            "thresholdP20": 51.8,
            "thresholdP10": 46.8
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 81.6,
            "thresholdP20": 55.9,
            "thresholdP10": 48.4
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 85.5,
            "thresholdP20": 59.3,
            "thresholdP10": 49
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 85.5,
            "thresholdP20": 63.9,
            "thresholdP10": 49.2
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 95.2,
            "thresholdP20": 64.3,
            "thresholdP10": 52.2
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 96.3,
            "thresholdP20": 65.1,
            "thresholdP10": 59.3
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 96.1,
            "thresholdP20": 68.4,
            "thresholdP10": 64.1
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 100.9,
            "thresholdP20": 71.9,
            "thresholdP10": 66
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 105.8,
            "thresholdP20": 76.4,
            "thresholdP10": 67.1
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 109.8,
            "thresholdP20": 82.3,
            "thresholdP10": 73.4
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 115.9,
            "thresholdP20": 86.6,
            "thresholdP10": 78.4
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 55.6,
            "accumNorm": 117.7,
            "thresholdP20": 86.7,
            "thresholdP10": 83.2
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 3,
            "accumObs": 58.6,
            "accumNorm": 119.3,
            "thresholdP20": 89.7,
            "thresholdP10": 84.9
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.1,
            "accumObs": 62.7,
            "accumNorm": 125,
            "thresholdP20": 93,
            "thresholdP10": 84.9
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5.4,
            "accumObs": 68.1,
            "accumNorm": 126.9,
            "thresholdP20": 94.9,
            "thresholdP10": 84.9
          }
        ]
      }
    }
  },
  "huancane": {
    "info": {
      "id": "huancane",
      "distrito": "HUANCANE",
      "departamento": "PUNO",
      "provincia": "HUANCANE",
      "ubigeo": "210000",
      "lat": -15.2033,
      "lon": -69.7633,
      "altitud_msnm": 3841,
      "svgX": 500.6,
      "svgY": 349.2
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "huancane",
          "distrito": "HUANCANE",
          "departamento": "PUNO",
          "provincia": "HUANCANE",
          "lat": -15.2033,
          "lon": -69.7633,
          "altitud_msnm": 3841
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 24.2,
        "normalClimatologicaMm": 67.05,
        "anomaliaPorcentual": -63.9,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 24.2 mm frente a una normal de 67.05 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 37.88,
          "limiteEscasoP20": 48.52,
          "limiteLigBajoP40": 61.28,
          "normalMedianaP50": 67.05,
          "limiteAbundanteP60": 82.42,
          "limiteExcesivoP80": 89.14
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 29.8,
            "thresholdP20": 20.4,
            "thresholdP10": 14.7
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 29.3,
            "thresholdP20": 18,
            "thresholdP10": 15
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 29,
            "thresholdP20": 19.6,
            "thresholdP10": 15.8
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 30,
            "thresholdP20": 19.6,
            "thresholdP10": 16.5
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 32.7,
            "thresholdP20": 20.5,
            "thresholdP10": 16.7
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 32.4,
            "thresholdP20": 20,
            "thresholdP10": 16.7
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 38.6,
            "thresholdP20": 20,
            "thresholdP10": 17.5
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 10.3,
            "accumObs": 10.5,
            "accumNorm": 38.7,
            "thresholdP20": 20.7,
            "thresholdP10": 17.7
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.2,
            "accumObs": 11.7,
            "accumNorm": 41.2,
            "thresholdP20": 20.9,
            "thresholdP10": 17.5
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 41.3,
            "thresholdP20": 24.1,
            "thresholdP10": 17.4
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 42.3,
            "thresholdP20": 24.6,
            "thresholdP10": 17.4
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 41.4,
            "thresholdP20": 26.1,
            "thresholdP10": 23
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 44,
            "thresholdP20": 27.6,
            "thresholdP10": 22.6
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 44.6,
            "thresholdP20": 28.6,
            "thresholdP10": 23.5
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 44.7,
            "thresholdP20": 29.1,
            "thresholdP10": 24.5
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 44.8,
            "thresholdP20": 29.2,
            "thresholdP10": 26.2
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 43.6,
            "thresholdP20": 30,
            "thresholdP10": 25.3
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 44.4,
            "thresholdP20": 32.6,
            "thresholdP10": 27.3
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 47.9,
            "thresholdP20": 33.1,
            "thresholdP10": 28.9
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 47.5,
            "thresholdP20": 35.3,
            "thresholdP10": 32
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 49.1,
            "thresholdP20": 37.7,
            "thresholdP10": 35.3
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 50.9,
            "thresholdP20": 39.1,
            "thresholdP10": 36.2
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 54.8,
            "thresholdP20": 41.8,
            "thresholdP10": 35.3
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 59.1,
            "thresholdP20": 38.4,
            "thresholdP10": 34.2
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 62.6,
            "thresholdP20": 38.9,
            "thresholdP10": 32.5
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 65.9,
            "thresholdP20": 39.2,
            "thresholdP10": 32.4
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 11.7,
            "accumNorm": 67.9,
            "thresholdP20": 38.9,
            "thresholdP10": 34.1
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 0.6,
            "accumObs": 12.3,
            "accumNorm": 65.6,
            "thresholdP20": 40.9,
            "thresholdP10": 34
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.7,
            "accumObs": 15,
            "accumNorm": 63.9,
            "thresholdP20": 45.5,
            "thresholdP10": 36.7
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 9.2,
            "accumObs": 24.2,
            "accumNorm": 67.1,
            "thresholdP20": 48.5,
            "thresholdP10": 37.9
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "huancane",
          "distrito": "HUANCANE",
          "departamento": "PUNO",
          "provincia": "HUANCANE",
          "lat": -15.2033,
          "lon": -69.7633,
          "altitud_msnm": 3841
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 66.9,
        "normalClimatologicaMm": 102.55,
        "anomaliaPorcentual": -34.8,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 60 días se registró una lluvia escasa (-34.8% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 64.91,
          "limiteEscasoP20": 75.84,
          "limiteLigBajoP40": 91.14,
          "normalMedianaP50": 102.55,
          "limiteAbundanteP60": 108.34,
          "limiteExcesivoP80": 131.32
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.6,
            "accumObs": 0.6,
            "accumNorm": 20.1,
            "thresholdP20": 8.3,
            "thresholdP10": 4.9
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 1,
            "accumObs": 1.6,
            "accumNorm": 20.9,
            "thresholdP20": 8.3,
            "thresholdP10": 4.9
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.4,
            "accumObs": 2,
            "accumNorm": 21.4,
            "thresholdP20": 8.3,
            "thresholdP10": 5
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 21.7,
            "thresholdP20": 8.3,
            "thresholdP10": 5.2
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 25.5,
            "thresholdP20": 8.3,
            "thresholdP10": 5.4
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 25.7,
            "thresholdP20": 8.1,
            "thresholdP10": 5.7
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 25,
            "thresholdP20": 7.9,
            "thresholdP10": 6.9
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 25.3,
            "thresholdP20": 8.2,
            "thresholdP10": 6.9
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 25,
            "thresholdP20": 8.2,
            "thresholdP10": 6.8
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 24.3,
            "thresholdP20": 8.6,
            "thresholdP10": 7.6
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0,
            "accumObs": 2,
            "accumNorm": 25.8,
            "thresholdP20": 9.9,
            "thresholdP10": 7.6
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.6,
            "accumObs": 2.6,
            "accumNorm": 26,
            "thresholdP20": 12.4,
            "thresholdP10": 7.7
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0,
            "accumObs": 2.6,
            "accumNorm": 27.9,
            "thresholdP20": 12.9,
            "thresholdP10": 8.6
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 1.5,
            "accumObs": 4.1,
            "accumNorm": 28.2,
            "thresholdP20": 12.9,
            "thresholdP10": 8.4
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.3,
            "accumObs": 6.4,
            "accumNorm": 28.8,
            "thresholdP20": 13.2,
            "thresholdP10": 8.5
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.6,
            "accumObs": 11,
            "accumNorm": 30.2,
            "thresholdP20": 16.6,
            "thresholdP10": 10.2
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 16.2,
            "accumObs": 27.2,
            "accumNorm": 31.7,
            "thresholdP20": 16.8,
            "thresholdP10": 12.9
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.6,
            "accumObs": 29.8,
            "accumNorm": 31.5,
            "thresholdP20": 17.4,
            "thresholdP10": 15.1
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.4,
            "accumObs": 33.2,
            "accumNorm": 31.6,
            "thresholdP20": 18,
            "thresholdP10": 15.1
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.6,
            "accumObs": 34.8,
            "accumNorm": 32.3,
            "thresholdP20": 18.9,
            "thresholdP10": 17
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 1,
            "accumObs": 35.8,
            "accumNorm": 34.8,
            "thresholdP20": 20.6,
            "thresholdP10": 17.8
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.2,
            "accumObs": 36,
            "accumNorm": 36.4,
            "thresholdP20": 21,
            "thresholdP10": 18
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 36,
            "accumNorm": 38.9,
            "thresholdP20": 21,
            "thresholdP10": 18.1
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.4,
            "accumObs": 36.4,
            "accumNorm": 39.6,
            "thresholdP20": 21.4,
            "thresholdP10": 18.1
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 37.7,
            "accumNorm": 40.3,
            "thresholdP20": 21.4,
            "thresholdP10": 18.1
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.6,
            "accumObs": 38.3,
            "accumNorm": 41.4,
            "thresholdP20": 21.8,
            "thresholdP10": 19
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.1,
            "accumObs": 42.4,
            "accumNorm": 42.1,
            "thresholdP20": 22,
            "thresholdP10": 17.9
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.3,
            "accumObs": 42.7,
            "accumNorm": 42.8,
            "thresholdP20": 24,
            "thresholdP10": 20.1
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 47.1,
            "thresholdP20": 24.9,
            "thresholdP10": 20.6
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 48.4,
            "thresholdP20": 25.2,
            "thresholdP10": 20.6
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 49.1,
            "thresholdP20": 29.5,
            "thresholdP10": 20.3
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 50.5,
            "thresholdP20": 29.6,
            "thresholdP10": 20.1
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 52.7,
            "thresholdP20": 30,
            "thresholdP10": 20.5
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 54,
            "thresholdP20": 31.6,
            "thresholdP10": 20.9
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 55.7,
            "thresholdP20": 31.8,
            "thresholdP10": 23.4
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 42.7,
            "accumNorm": 57.1,
            "thresholdP20": 32.5,
            "thresholdP10": 24.3
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.2,
            "accumObs": 42.9,
            "accumNorm": 57.2,
            "thresholdP20": 32.6,
            "thresholdP10": 26.4
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 10.3,
            "accumObs": 53.2,
            "accumNorm": 57.3,
            "thresholdP20": 35.2,
            "thresholdP10": 28
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.2,
            "accumObs": 54.4,
            "accumNorm": 61.7,
            "thresholdP20": 37.2,
            "thresholdP10": 29.8
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 63.1,
            "thresholdP20": 39.1,
            "thresholdP10": 33.7
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 64.5,
            "thresholdP20": 39.7,
            "thresholdP10": 35.1
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 66.4,
            "thresholdP20": 41,
            "thresholdP10": 34.8
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 69.2,
            "thresholdP20": 42.8,
            "thresholdP10": 36
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 68.5,
            "thresholdP20": 44.7,
            "thresholdP10": 36.4
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 68.5,
            "thresholdP20": 46.7,
            "thresholdP10": 36.4
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 69.6,
            "thresholdP20": 47.1,
            "thresholdP10": 36.3
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 69.3,
            "thresholdP20": 49.3,
            "thresholdP10": 40.6
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 72.2,
            "thresholdP20": 51.7,
            "thresholdP10": 42.4
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 73.3,
            "thresholdP20": 51.3,
            "thresholdP10": 44
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 74.8,
            "thresholdP20": 51.9,
            "thresholdP10": 44.8
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 75.4,
            "thresholdP20": 54.2,
            "thresholdP10": 49
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 75.2,
            "thresholdP20": 58.8,
            "thresholdP10": 51.6
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 78.5,
            "thresholdP20": 65.1,
            "thresholdP10": 54.2
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 84.8,
            "thresholdP20": 65.9,
            "thresholdP10": 55
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 85.3,
            "thresholdP20": 66.6,
            "thresholdP10": 57.5
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 90,
            "thresholdP20": 66.3,
            "thresholdP10": 59.5
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 54.4,
            "accumNorm": 92.6,
            "thresholdP20": 69.3,
            "thresholdP10": 63.8
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 0.6,
            "accumObs": 55,
            "accumNorm": 94.1,
            "thresholdP20": 74.3,
            "thresholdP10": 64.1
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.7,
            "accumObs": 57.7,
            "accumNorm": 95.6,
            "thresholdP20": 74.5,
            "thresholdP10": 64.8
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 9.2,
            "accumObs": 66.9,
            "accumNorm": 102.6,
            "thresholdP20": 75.8,
            "thresholdP10": 64.9
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "huancane",
          "distrito": "HUANCANE",
          "departamento": "PUNO",
          "provincia": "HUANCANE",
          "lat": -15.2033,
          "lon": -69.7633,
          "altitud_msnm": 3841
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 79,
        "normalClimatologicaMm": 113.95,
        "anomaliaPorcentual": -30.7,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 90 días se registró una lluvia escasa (-30.7% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 68.65,
          "limiteEscasoP20": 86.24,
          "limiteLigBajoP40": 104.72,
          "normalMedianaP50": 113.95,
          "limiteAbundanteP60": 125.5,
          "limiteExcesivoP80": 146.8
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 38.1,
            "thresholdP20": 19.6,
            "thresholdP10": 16.9
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 36.9,
            "thresholdP20": 18.3,
            "thresholdP10": 16.2
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 37.1,
            "thresholdP20": 18,
            "thresholdP10": 14.9
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 37.4,
            "thresholdP20": 17.8,
            "thresholdP10": 14.7
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 36.9,
            "thresholdP20": 17.4,
            "thresholdP10": 14.5
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 37,
            "thresholdP20": 17.5,
            "thresholdP10": 14.3
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.1,
            "accumObs": 0.1,
            "accumNorm": 32.9,
            "thresholdP20": 17.6,
            "thresholdP10": 13.2
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 30.2,
            "thresholdP20": 17.5,
            "thresholdP10": 12.7
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 30.2,
            "thresholdP20": 16.3,
            "thresholdP10": 12.6
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 28.6,
            "thresholdP20": 14.7,
            "thresholdP10": 12.7
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 28.6,
            "thresholdP20": 14.7,
            "thresholdP10": 12.8
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 28.4,
            "thresholdP20": 14.7,
            "thresholdP10": 12.2
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 28.4,
            "thresholdP20": 14.9,
            "thresholdP10": 12
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 27.1,
            "thresholdP20": 15.5,
            "thresholdP10": 11.8
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 25.5,
            "thresholdP20": 15.6,
            "thresholdP10": 12.8
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 24.6,
            "thresholdP20": 16.1,
            "thresholdP10": 12.8
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 24.8,
            "thresholdP20": 15.3,
            "thresholdP10": 13.2
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 0.5,
            "accumObs": 0.6,
            "accumNorm": 24,
            "thresholdP20": 14,
            "thresholdP10": 12.6
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.4,
            "accumObs": 1,
            "accumNorm": 23,
            "thresholdP20": 13.7,
            "thresholdP10": 12.6
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.2,
            "accumObs": 1.2,
            "accumNorm": 23.2,
            "thresholdP20": 13.7,
            "thresholdP10": 12.1
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 23.4,
            "thresholdP20": 14.2,
            "thresholdP10": 11.9
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 1.4,
            "accumObs": 2.6,
            "accumNorm": 23.8,
            "thresholdP20": 14.5,
            "thresholdP10": 11.2
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0.3,
            "accumObs": 2.9,
            "accumNorm": 23.9,
            "thresholdP20": 14.5,
            "thresholdP10": 9.1
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0.1,
            "accumObs": 3,
            "accumNorm": 25.2,
            "thresholdP20": 14.3,
            "thresholdP10": 9.1
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1,
            "accumObs": 4,
            "accumNorm": 27.3,
            "thresholdP20": 14.4,
            "thresholdP10": 9.2
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 7.4,
            "accumObs": 11.4,
            "accumNorm": 26.6,
            "thresholdP20": 14.7,
            "thresholdP10": 9.2
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 11.4,
            "accumNorm": 27.5,
            "thresholdP20": 14.9,
            "thresholdP10": 9.3
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 11.4,
            "accumNorm": 28.9,
            "thresholdP20": 15.2,
            "thresholdP10": 9.6
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 11.4,
            "accumNorm": 29.4,
            "thresholdP20": 15.2,
            "thresholdP10": 9.6
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.7,
            "accumObs": 12.1,
            "accumNorm": 29.3,
            "thresholdP20": 15.1,
            "thresholdP10": 9.6
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.6,
            "accumObs": 12.7,
            "accumNorm": 29.9,
            "thresholdP20": 15.1,
            "thresholdP10": 9.5
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 1,
            "accumObs": 13.7,
            "accumNorm": 31,
            "thresholdP20": 15.2,
            "thresholdP10": 9.5
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.4,
            "accumObs": 14.1,
            "accumNorm": 32.2,
            "thresholdP20": 15.7,
            "thresholdP10": 9.5
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 32.4,
            "thresholdP20": 16,
            "thresholdP10": 9.3
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 36.2,
            "thresholdP20": 16.3,
            "thresholdP10": 9.3
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 37.3,
            "thresholdP20": 12.2,
            "thresholdP10": 9.3
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 37.6,
            "thresholdP20": 11.8,
            "thresholdP10": 9.3
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 37.3,
            "thresholdP20": 13.1,
            "thresholdP10": 9.3
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 37.6,
            "thresholdP20": 13.6,
            "thresholdP10": 9.3
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 37.6,
            "thresholdP20": 13.4,
            "thresholdP10": 9.3
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0,
            "accumObs": 14.1,
            "accumNorm": 37.8,
            "thresholdP20": 13.9,
            "thresholdP10": 9.4
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.6,
            "accumObs": 14.7,
            "accumNorm": 38.1,
            "thresholdP20": 14.6,
            "thresholdP10": 9.4
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0,
            "accumObs": 14.7,
            "accumNorm": 39.2,
            "thresholdP20": 14.5,
            "thresholdP10": 12.3
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 1.5,
            "accumObs": 16.2,
            "accumNorm": 41,
            "thresholdP20": 14,
            "thresholdP10": 12.8
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.3,
            "accumObs": 18.5,
            "accumNorm": 40.7,
            "thresholdP20": 15.6,
            "thresholdP10": 12.9
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.6,
            "accumObs": 23.1,
            "accumNorm": 40,
            "thresholdP20": 17.4,
            "thresholdP10": 12.9
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 16.2,
            "accumObs": 39.3,
            "accumNorm": 40,
            "thresholdP20": 17.6,
            "thresholdP10": 12.9
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.6,
            "accumObs": 41.9,
            "accumNorm": 40.3,
            "thresholdP20": 18.2,
            "thresholdP10": 15.3
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.4,
            "accumObs": 45.3,
            "accumNorm": 41,
            "thresholdP20": 19.7,
            "thresholdP10": 15.3
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.6,
            "accumObs": 46.9,
            "accumNorm": 41,
            "thresholdP20": 23,
            "thresholdP10": 17.9
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 1,
            "accumObs": 47.9,
            "accumNorm": 41.6,
            "thresholdP20": 24.6,
            "thresholdP10": 17.9
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.2,
            "accumObs": 48.1,
            "accumNorm": 41.9,
            "thresholdP20": 27.8,
            "thresholdP10": 18.1
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 48.1,
            "accumNorm": 44.5,
            "thresholdP20": 30.9,
            "thresholdP10": 18.6
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.4,
            "accumObs": 48.5,
            "accumNorm": 47.5,
            "thresholdP20": 31.3,
            "thresholdP10": 19.4
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 49.8,
            "accumNorm": 47.5,
            "thresholdP20": 32.2,
            "thresholdP10": 19.4
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.6,
            "accumObs": 50.4,
            "accumNorm": 48.8,
            "thresholdP20": 32.3,
            "thresholdP10": 19.5
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.1,
            "accumObs": 54.5,
            "accumNorm": 49,
            "thresholdP20": 32.3,
            "thresholdP10": 19.6
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.3,
            "accumObs": 54.8,
            "accumNorm": 50.4,
            "thresholdP20": 33,
            "thresholdP10": 21.8
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 56.5,
            "thresholdP20": 33.7,
            "thresholdP10": 22.3
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 56,
            "thresholdP20": 34.3,
            "thresholdP10": 22.3
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 57,
            "thresholdP20": 36.9,
            "thresholdP10": 22.3
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 57.1,
            "thresholdP20": 36.4,
            "thresholdP10": 22.4
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 59.7,
            "thresholdP20": 36.6,
            "thresholdP10": 24.5
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 61.5,
            "thresholdP20": 37.3,
            "thresholdP10": 25.7
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 62.9,
            "thresholdP20": 37.4,
            "thresholdP10": 25.7
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 54.8,
            "accumNorm": 62.9,
            "thresholdP20": 39.8,
            "thresholdP10": 26.2
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.2,
            "accumObs": 55,
            "accumNorm": 63,
            "thresholdP20": 42.7,
            "thresholdP10": 29.5
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 10.3,
            "accumObs": 65.3,
            "accumNorm": 66.1,
            "thresholdP20": 43.2,
            "thresholdP10": 34
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.2,
            "accumObs": 66.5,
            "accumNorm": 67.9,
            "thresholdP20": 44.3,
            "thresholdP10": 35.4
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 70.4,
            "thresholdP20": 48.5,
            "thresholdP10": 36.1
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 72.6,
            "thresholdP20": 50.1,
            "thresholdP10": 36.3
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 73.5,
            "thresholdP20": 50,
            "thresholdP10": 42.5
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 75.2,
            "thresholdP20": 50.9,
            "thresholdP10": 42.5
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 74.8,
            "thresholdP20": 51.3,
            "thresholdP10": 42.5
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 76.1,
            "thresholdP20": 51.4,
            "thresholdP10": 42.6
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 79.3,
            "thresholdP20": 50.1,
            "thresholdP10": 42.7
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 80.8,
            "thresholdP20": 54.7,
            "thresholdP10": 43.4
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 84.3,
            "thresholdP20": 56.1,
            "thresholdP10": 44.6
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 85.3,
            "thresholdP20": 56.2,
            "thresholdP10": 46.4
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 90.6,
            "thresholdP20": 56.4,
            "thresholdP10": 46.6
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 92.7,
            "thresholdP20": 56.3,
            "thresholdP10": 53
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 95.3,
            "thresholdP20": 61.4,
            "thresholdP10": 54.4
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 96.2,
            "thresholdP20": 67.7,
            "thresholdP10": 55.5
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 99,
            "thresholdP20": 68.7,
            "thresholdP10": 56.3
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 103,
            "thresholdP20": 70.3,
            "thresholdP10": 58.9
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 103,
            "thresholdP20": 70.3,
            "thresholdP10": 60.9
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 66.5,
            "accumNorm": 103.2,
            "thresholdP20": 72.9,
            "thresholdP10": 66.1
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 0.6,
            "accumObs": 67.1,
            "accumNorm": 108.9,
            "thresholdP20": 79.7,
            "thresholdP10": 67.6
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.7,
            "accumObs": 69.8,
            "accumNorm": 113.7,
            "thresholdP20": 83.3,
            "thresholdP10": 68.5
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 9.2,
            "accumObs": 79,
            "accumNorm": 114,
            "thresholdP20": 86.2,
            "thresholdP10": 68.7
          }
        ]
      }
    }
  },
  "taraco": {
    "info": {
      "id": "taraco",
      "distrito": "TARACO",
      "departamento": "PUNO",
      "provincia": "HUANCANE",
      "ubigeo": "210000",
      "lat": -15.285,
      "lon": -69.903,
      "altitud_msnm": 3825,
      "svgX": 485.2,
      "svgY": 356
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "taraco",
          "distrito": "TARACO",
          "departamento": "PUNO",
          "provincia": "HUANCANE",
          "lat": -15.285,
          "lon": -69.903,
          "altitud_msnm": 3825
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 26.6,
        "normalClimatologicaMm": 72.45,
        "anomaliaPorcentual": -63.3,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 26.6 mm frente a una normal de 72.45 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 41.82,
          "limiteEscasoP20": 51.72,
          "limiteLigBajoP40": 68.6,
          "normalMedianaP50": 72.45,
          "limiteAbundanteP60": 75.46,
          "limiteExcesivoP80": 86.4
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 31.8,
            "thresholdP20": 20,
            "thresholdP10": 16.3
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 31.7,
            "thresholdP20": 19.1,
            "thresholdP10": 16.3
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.2,
            "accumObs": 0.4,
            "accumNorm": 30.5,
            "thresholdP20": 18.9,
            "thresholdP10": 16.4
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 32.1,
            "thresholdP20": 19.2,
            "thresholdP10": 17.5
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 34.4,
            "thresholdP20": 19.2,
            "thresholdP10": 13.9
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.1,
            "accumObs": 0.5,
            "accumNorm": 36.2,
            "thresholdP20": 19.7,
            "thresholdP10": 18
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 1,
            "accumNorm": 38.7,
            "thresholdP20": 19.9,
            "thresholdP10": 18.7
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 12.9,
            "accumObs": 13.9,
            "accumNorm": 40.1,
            "thresholdP20": 20.8,
            "thresholdP10": 19
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.6,
            "accumObs": 14.5,
            "accumNorm": 43.1,
            "thresholdP20": 20.8,
            "thresholdP10": 18.8
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 42.3,
            "thresholdP20": 24.6,
            "thresholdP10": 18.8
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 43.3,
            "thresholdP20": 26.7,
            "thresholdP10": 18.8
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 46.6,
            "thresholdP20": 28.3,
            "thresholdP10": 20.5
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 48.7,
            "thresholdP20": 29.9,
            "thresholdP10": 19.5
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 47.7,
            "thresholdP20": 31.2,
            "thresholdP10": 20.2
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 46.9,
            "thresholdP20": 32.7,
            "thresholdP10": 24.7
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 46.4,
            "thresholdP20": 33.4,
            "thresholdP10": 23.8
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 44.4,
            "thresholdP20": 33.7,
            "thresholdP10": 27.6
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 48.2,
            "thresholdP20": 34.7,
            "thresholdP10": 27.9
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 49,
            "thresholdP20": 34.6,
            "thresholdP10": 30.8
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 50.6,
            "thresholdP20": 37.8,
            "thresholdP10": 34.2
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 51.5,
            "thresholdP20": 39,
            "thresholdP10": 36.7
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 52.8,
            "thresholdP20": 43.6,
            "thresholdP10": 39.1
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 53.9,
            "thresholdP20": 47.4,
            "thresholdP10": 39.3
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 55.6,
            "thresholdP20": 44.8,
            "thresholdP10": 40.1
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 60.2,
            "thresholdP20": 46.4,
            "thresholdP10": 41.7
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 67.4,
            "thresholdP20": 45.5,
            "thresholdP10": 40.9
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 14.5,
            "accumNorm": 68.5,
            "thresholdP20": 44.6,
            "thresholdP10": 41
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 0.5,
            "accumObs": 15,
            "accumNorm": 69.5,
            "thresholdP20": 46.1,
            "thresholdP10": 38.5
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.2,
            "accumObs": 19.2,
            "accumNorm": 71.6,
            "thresholdP20": 47.6,
            "thresholdP10": 41.2
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.4,
            "accumObs": 26.6,
            "accumNorm": 72.5,
            "thresholdP20": 51.7,
            "thresholdP10": 41.8
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "taraco",
          "distrito": "TARACO",
          "departamento": "PUNO",
          "provincia": "HUANCANE",
          "lat": -15.285,
          "lon": -69.903,
          "altitud_msnm": 3825
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 73.2,
        "normalClimatologicaMm": 97.45,
        "anomaliaPorcentual": -24.9,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 60 días se registró una lluvia escasa (-24.9% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 64.69,
          "limiteEscasoP20": 81.18,
          "limiteLigBajoP40": 92.8,
          "normalMedianaP50": 97.45,
          "limiteAbundanteP60": 110.74,
          "limiteExcesivoP80": 127.22
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.7,
            "accumObs": 0.7,
            "accumNorm": 15.9,
            "thresholdP20": 6.4,
            "thresholdP10": 3.2
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.2,
            "accumObs": 0.9,
            "accumNorm": 16.9,
            "thresholdP20": 6.1,
            "thresholdP10": 3.2
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.1,
            "accumObs": 1,
            "accumNorm": 17.6,
            "thresholdP20": 6.1,
            "thresholdP10": 3.2
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 17.7,
            "thresholdP20": 6.1,
            "thresholdP10": 4.2
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 19.8,
            "thresholdP20": 6.4,
            "thresholdP10": 5.4
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 20.6,
            "thresholdP20": 6.4,
            "thresholdP10": 5.5
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 20.6,
            "thresholdP20": 6.6,
            "thresholdP10": 5.5
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 21.4,
            "thresholdP20": 6.9,
            "thresholdP10": 5.8
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 20.4,
            "thresholdP20": 7.4,
            "thresholdP10": 5.6
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 19.2,
            "thresholdP20": 7.7,
            "thresholdP10": 5.2
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.1,
            "accumObs": 1.1,
            "accumNorm": 20.9,
            "thresholdP20": 9.5,
            "thresholdP10": 5.3
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.9,
            "accumObs": 2,
            "accumNorm": 23.1,
            "thresholdP20": 11.4,
            "thresholdP10": 5.3
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.1,
            "accumObs": 2.1,
            "accumNorm": 24,
            "thresholdP20": 11.6,
            "thresholdP10": 5.9
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 0.5,
            "accumObs": 2.6,
            "accumNorm": 25.1,
            "thresholdP20": 11.6,
            "thresholdP10": 5.9
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.8,
            "accumObs": 5.4,
            "accumNorm": 25.4,
            "thresholdP20": 10.3,
            "thresholdP10": 7.2
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 6.6,
            "accumObs": 12,
            "accumNorm": 27.4,
            "thresholdP20": 12.8,
            "thresholdP10": 7.7
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 19,
            "accumObs": 31,
            "accumNorm": 27.4,
            "thresholdP20": 12.8,
            "thresholdP10": 9.6
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3,
            "accumObs": 34,
            "accumNorm": 27.8,
            "thresholdP20": 13.3,
            "thresholdP10": 10.4
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.7,
            "accumObs": 37.7,
            "accumNorm": 29.4,
            "thresholdP20": 16.4,
            "thresholdP10": 10.5
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 0.6,
            "accumObs": 38.3,
            "accumNorm": 30.6,
            "thresholdP20": 18.2,
            "thresholdP10": 10.7
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.9,
            "accumObs": 41.2,
            "accumNorm": 30.5,
            "thresholdP20": 19.5,
            "thresholdP10": 13.3
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0,
            "accumObs": 41.2,
            "accumNorm": 33.2,
            "thresholdP20": 21.2,
            "thresholdP10": 13.5
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 41.2,
            "accumNorm": 33.2,
            "thresholdP20": 21.5,
            "thresholdP10": 13.7
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.1,
            "accumObs": 41.3,
            "accumNorm": 34.6,
            "thresholdP20": 21.5,
            "thresholdP10": 18.3
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 42.6,
            "accumNorm": 36.2,
            "thresholdP20": 21.5,
            "thresholdP10": 18.6
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 42.6,
            "accumNorm": 39,
            "thresholdP20": 20.8,
            "thresholdP10": 18.6
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 3.6,
            "accumObs": 46.2,
            "accumNorm": 38.2,
            "thresholdP20": 21.2,
            "thresholdP10": 18.6
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.4,
            "accumObs": 46.6,
            "accumNorm": 39.7,
            "thresholdP20": 24.5,
            "thresholdP10": 18.6
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 46.6,
            "accumNorm": 41.2,
            "thresholdP20": 24.9,
            "thresholdP10": 18.6
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 46.6,
            "accumNorm": 42.3,
            "thresholdP20": 25.1,
            "thresholdP10": 18.6
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 46.8,
            "accumNorm": 44.9,
            "thresholdP20": 25.1,
            "thresholdP10": 19.6
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 46.8,
            "accumNorm": 51.2,
            "thresholdP20": 25.9,
            "thresholdP10": 19.7
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.2,
            "accumObs": 47,
            "accumNorm": 53.7,
            "thresholdP20": 28.9,
            "thresholdP10": 21.8
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 54.2,
            "thresholdP20": 30.2,
            "thresholdP10": 21.8
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 47,
            "accumNorm": 54.9,
            "thresholdP20": 30.2,
            "thresholdP10": 21.7
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.1,
            "accumObs": 47.1,
            "accumNorm": 55,
            "thresholdP20": 30.5,
            "thresholdP10": 23.2
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 47.6,
            "accumNorm": 59.2,
            "thresholdP20": 32.7,
            "thresholdP10": 23.2
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 12.9,
            "accumObs": 60.5,
            "accumNorm": 59.8,
            "thresholdP20": 35.5,
            "thresholdP10": 23.2
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.6,
            "accumObs": 61.1,
            "accumNorm": 62.2,
            "thresholdP20": 35.6,
            "thresholdP10": 23.6
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 63.1,
            "thresholdP20": 38.1,
            "thresholdP10": 26
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 67.5,
            "thresholdP20": 38.9,
            "thresholdP10": 27.6
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 70.9,
            "thresholdP20": 40.8,
            "thresholdP10": 34.2
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 71.8,
            "thresholdP20": 42.6,
            "thresholdP10": 35.9
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 71.8,
            "thresholdP20": 44.3,
            "thresholdP10": 35.8
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 71.8,
            "thresholdP20": 46.2,
            "thresholdP10": 36.2
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 72.7,
            "thresholdP20": 46.2,
            "thresholdP10": 36.2
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 73.3,
            "thresholdP20": 46.6,
            "thresholdP10": 44
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 74.7,
            "thresholdP20": 47.4,
            "thresholdP10": 45.6
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 76.4,
            "thresholdP20": 50.7,
            "thresholdP10": 45.8
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 77.7,
            "thresholdP20": 51.3,
            "thresholdP10": 46.5
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 78.7,
            "thresholdP20": 53.8,
            "thresholdP10": 49
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 79.5,
            "thresholdP20": 60.8,
            "thresholdP10": 55.3
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 80.2,
            "thresholdP20": 65,
            "thresholdP10": 57.1
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 80.8,
            "thresholdP20": 68.2,
            "thresholdP10": 62
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 86.5,
            "thresholdP20": 71.7,
            "thresholdP10": 65.3
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 87.6,
            "thresholdP20": 72.5,
            "thresholdP10": 63.2
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 61.1,
            "accumNorm": 88.3,
            "thresholdP20": 74.7,
            "thresholdP10": 62.8
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 0.5,
            "accumObs": 61.6,
            "accumNorm": 91.7,
            "thresholdP20": 76.7,
            "thresholdP10": 63.1
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.2,
            "accumObs": 65.8,
            "accumNorm": 93.6,
            "thresholdP20": 78.5,
            "thresholdP10": 63.9
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.4,
            "accumObs": 73.2,
            "accumNorm": 97.5,
            "thresholdP20": 81.2,
            "thresholdP10": 64.7
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "taraco",
          "distrito": "TARACO",
          "departamento": "PUNO",
          "provincia": "HUANCANE",
          "lat": -15.285,
          "lon": -69.903,
          "altitud_msnm": 3825
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 85.3,
        "normalClimatologicaMm": 114.35,
        "anomaliaPorcentual": -25.4,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 90 días se registró una lluvia escasa (-25.4% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 78.37,
          "limiteEscasoP20": 86.56,
          "limiteLigBajoP40": 104.88,
          "normalMedianaP50": 114.35,
          "limiteAbundanteP60": 121.56,
          "limiteExcesivoP80": 137.56
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 36.2,
            "thresholdP20": 18.6,
            "thresholdP10": 16.3
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 36,
            "thresholdP20": 17.1,
            "thresholdP10": 14.8
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 35.9,
            "thresholdP20": 18,
            "thresholdP10": 14.2
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 35.9,
            "thresholdP20": 17.8,
            "thresholdP10": 14.3
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 34.3,
            "thresholdP20": 17.3,
            "thresholdP10": 13.6
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 31.2,
            "thresholdP20": 16.6,
            "thresholdP10": 12.9
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.3,
            "accumObs": 0.3,
            "accumNorm": 28.7,
            "thresholdP20": 16.1,
            "thresholdP10": 11.8
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 26,
            "thresholdP20": 14.8,
            "thresholdP10": 11.3
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 26,
            "thresholdP20": 12.8,
            "thresholdP10": 9.5
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 25.9,
            "thresholdP20": 12.8,
            "thresholdP10": 9.3
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 25.9,
            "thresholdP20": 12.5,
            "thresholdP10": 9.7
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 24.8,
            "thresholdP20": 12.4,
            "thresholdP10": 9.1
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 24.2,
            "thresholdP20": 12.1,
            "thresholdP10": 9.1
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 22.7,
            "thresholdP20": 12.4,
            "thresholdP10": 9.6
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 22.5,
            "thresholdP20": 12.4,
            "thresholdP10": 10.2
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 21.2,
            "thresholdP20": 12.4,
            "thresholdP10": 10.5
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 0.3,
            "accumNorm": 20.5,
            "thresholdP20": 11.9,
            "thresholdP10": 10.4
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 1.6,
            "accumObs": 1.9,
            "accumNorm": 18.5,
            "thresholdP20": 11.9,
            "thresholdP10": 10.4
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.6,
            "accumObs": 2.5,
            "accumNorm": 19.3,
            "thresholdP20": 12.1,
            "thresholdP10": 10.3
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0,
            "accumObs": 2.5,
            "accumNorm": 20.6,
            "thresholdP20": 12.4,
            "thresholdP10": 10.3
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 2.5,
            "accumNorm": 20.7,
            "thresholdP20": 12.4,
            "thresholdP10": 10.3
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0.7,
            "accumObs": 3.2,
            "accumNorm": 20.5,
            "thresholdP20": 12.2,
            "thresholdP10": 9.8
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 3.2,
            "accumNorm": 20.5,
            "thresholdP20": 12.2,
            "thresholdP10": 9.7
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 3.2,
            "accumNorm": 20.3,
            "thresholdP20": 11.2,
            "thresholdP10": 9.7
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.3,
            "accumObs": 4.5,
            "accumNorm": 22.1,
            "thresholdP20": 11.2,
            "thresholdP10": 9.8
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 7.1,
            "accumObs": 11.6,
            "accumNorm": 21.8,
            "thresholdP20": 11.2,
            "thresholdP10": 9.8
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 11.6,
            "accumNorm": 21.5,
            "thresholdP20": 11.5,
            "thresholdP10": 9.8
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 11.6,
            "accumNorm": 22.5,
            "thresholdP20": 11.5,
            "thresholdP10": 9.8
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 11.6,
            "accumNorm": 22.5,
            "thresholdP20": 11.5,
            "thresholdP10": 9.2
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.5,
            "accumObs": 12.1,
            "accumNorm": 22.5,
            "thresholdP20": 11.6,
            "thresholdP10": 9.2
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.7,
            "accumObs": 12.8,
            "accumNorm": 22.6,
            "thresholdP20": 11.5,
            "thresholdP10": 9.2
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.2,
            "accumObs": 13,
            "accumNorm": 26.6,
            "thresholdP20": 11.5,
            "thresholdP10": 9.2
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.1,
            "accumObs": 13.1,
            "accumNorm": 26.8,
            "thresholdP20": 11.2,
            "thresholdP10": 8.7
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 26.8,
            "thresholdP20": 11.7,
            "thresholdP10": 6.4
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 30.8,
            "thresholdP20": 11.5,
            "thresholdP10": 6.4
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 32.2,
            "thresholdP20": 10.8,
            "thresholdP10": 6.3
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 32,
            "thresholdP20": 10.8,
            "thresholdP10": 6.3
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 31,
            "thresholdP20": 10.8,
            "thresholdP10": 6.4
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 31.1,
            "thresholdP20": 10.7,
            "thresholdP10": 6.4
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 31.1,
            "thresholdP20": 11.7,
            "thresholdP10": 6.4
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.1,
            "accumObs": 13.2,
            "accumNorm": 32.2,
            "thresholdP20": 13.8,
            "thresholdP10": 9.3
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.9,
            "accumObs": 14.1,
            "accumNorm": 34.4,
            "thresholdP20": 14.2,
            "thresholdP10": 9.3
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.1,
            "accumObs": 14.2,
            "accumNorm": 35.5,
            "thresholdP20": 15.1,
            "thresholdP10": 9.3
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 0.5,
            "accumObs": 14.7,
            "accumNorm": 37.2,
            "thresholdP20": 15.3,
            "thresholdP10": 9.3
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.8,
            "accumObs": 17.5,
            "accumNorm": 31.8,
            "thresholdP20": 16,
            "thresholdP10": 9.5
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 6.6,
            "accumObs": 24.1,
            "accumNorm": 33.5,
            "thresholdP20": 18.5,
            "thresholdP10": 9.5
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 19,
            "accumObs": 43.1,
            "accumNorm": 35.6,
            "thresholdP20": 17.9,
            "thresholdP10": 11.1
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3,
            "accumObs": 46.1,
            "accumNorm": 35.6,
            "thresholdP20": 18,
            "thresholdP10": 11.3
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.7,
            "accumObs": 49.8,
            "accumNorm": 34.3,
            "thresholdP20": 18.8,
            "thresholdP10": 11.3
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 0.6,
            "accumObs": 50.4,
            "accumNorm": 31.5,
            "thresholdP20": 20.5,
            "thresholdP10": 13
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.9,
            "accumObs": 53.3,
            "accumNorm": 33,
            "thresholdP20": 23.8,
            "thresholdP10": 16.1
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0,
            "accumObs": 53.3,
            "accumNorm": 36.3,
            "thresholdP20": 24,
            "thresholdP10": 16.1
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 53.3,
            "accumNorm": 38,
            "thresholdP20": 28.5,
            "thresholdP10": 16.2
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.1,
            "accumObs": 53.4,
            "accumNorm": 41.4,
            "thresholdP20": 29.3,
            "thresholdP10": 19.3
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 54.7,
            "accumNorm": 43.5,
            "thresholdP20": 29.4,
            "thresholdP10": 20.5
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 54.7,
            "accumNorm": 45.2,
            "thresholdP20": 29.5,
            "thresholdP10": 20.6
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 3.6,
            "accumObs": 58.3,
            "accumNorm": 46.7,
            "thresholdP20": 29.6,
            "thresholdP10": 21.4
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.4,
            "accumObs": 58.7,
            "accumNorm": 46.9,
            "thresholdP20": 31,
            "thresholdP10": 24.1
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 58.7,
            "accumNorm": 54.3,
            "thresholdP20": 31.1,
            "thresholdP10": 23.8
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 58.7,
            "accumNorm": 57.3,
            "thresholdP20": 31.7,
            "thresholdP10": 21.3
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 58.9,
            "accumNorm": 57.3,
            "thresholdP20": 32.1,
            "thresholdP10": 26.2
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 58.9,
            "accumNorm": 60.1,
            "thresholdP20": 32.1,
            "thresholdP10": 21.1
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.2,
            "accumObs": 59.1,
            "accumNorm": 61.3,
            "thresholdP20": 34.4,
            "thresholdP10": 23.6
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 59.1,
            "accumNorm": 62,
            "thresholdP20": 37.2,
            "thresholdP10": 23.6
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 59.1,
            "accumNorm": 62.2,
            "thresholdP20": 37.2,
            "thresholdP10": 24.5
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.1,
            "accumObs": 59.2,
            "accumNorm": 62.3,
            "thresholdP20": 37.1,
            "thresholdP10": 26.8
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.5,
            "accumObs": 59.7,
            "accumNorm": 62.8,
            "thresholdP20": 40.6,
            "thresholdP10": 31.4
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 12.9,
            "accumObs": 72.6,
            "accumNorm": 66.1,
            "thresholdP20": 43.1,
            "thresholdP10": 31.4
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.6,
            "accumObs": 73.2,
            "accumNorm": 67.8,
            "thresholdP20": 46.1,
            "thresholdP10": 31.4
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 71.2,
            "thresholdP20": 46.1,
            "thresholdP10": 35.3
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 72.1,
            "thresholdP20": 47.3,
            "thresholdP10": 38.9
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 75.8,
            "thresholdP20": 50.2,
            "thresholdP10": 42.4
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 77.9,
            "thresholdP20": 52.9,
            "thresholdP10": 44
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 73.9,
            "thresholdP20": 53.3,
            "thresholdP10": 45.5
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 74.3,
            "thresholdP20": 53.7,
            "thresholdP10": 45.8
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 74.9,
            "thresholdP20": 53.8,
            "thresholdP10": 45.6
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 76.1,
            "thresholdP20": 54.4,
            "thresholdP10": 49.5
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 80.2,
            "thresholdP20": 54.7,
            "thresholdP10": 52.9
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 83,
            "thresholdP20": 55.5,
            "thresholdP10": 53.1
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 88.1,
            "thresholdP20": 56.3,
            "thresholdP10": 53.1
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 88.4,
            "thresholdP20": 57.6,
            "thresholdP10": 54.5
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 91.8,
            "thresholdP20": 65.2,
            "thresholdP10": 57.3
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 93,
            "thresholdP20": 68,
            "thresholdP10": 65.4
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 98,
            "thresholdP20": 70.2,
            "thresholdP10": 66.6
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 98.1,
            "thresholdP20": 75,
            "thresholdP10": 67.3
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 98.1,
            "thresholdP20": 76.1,
            "thresholdP10": 67.2
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 73.2,
            "accumNorm": 102.3,
            "thresholdP20": 78.6,
            "thresholdP10": 75.2
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 0.5,
            "accumObs": 73.7,
            "accumNorm": 107.6,
            "thresholdP20": 82.6,
            "thresholdP10": 75.4
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.2,
            "accumObs": 77.9,
            "accumNorm": 111.1,
            "thresholdP20": 83.3,
            "thresholdP10": 77.9
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.4,
            "accumObs": 85.3,
            "accumNorm": 114.4,
            "thresholdP20": 86.6,
            "thresholdP10": 78.4
          }
        ]
      }
    }
  },
  "moho": {
    "info": {
      "id": "moho",
      "distrito": "MOHO",
      "departamento": "PUNO",
      "provincia": "MOHO",
      "ubigeo": "210000",
      "lat": -15.3611,
      "lon": -69.4989,
      "altitud_msnm": 3840,
      "svgX": 529.8,
      "svgY": 362.3
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "moho",
          "distrito": "MOHO",
          "departamento": "PUNO",
          "provincia": "MOHO",
          "lat": -15.3611,
          "lon": -69.4989,
          "altitud_msnm": 3840
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 26.6,
        "normalClimatologicaMm": 67.1,
        "anomaliaPorcentual": -60.4,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 26.6 mm frente a una normal de 67.1 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 38.58,
          "limiteEscasoP20": 46.8,
          "limiteLigBajoP40": 56.52,
          "normalMedianaP50": 67.1,
          "limiteAbundanteP60": 74,
          "limiteExcesivoP80": 82.3
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 0.4,
            "accumNorm": 33.2,
            "thresholdP20": 21.7,
            "thresholdP10": 11.4
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 32.7,
            "thresholdP20": 20.3,
            "thresholdP10": 12.2
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 33.5,
            "thresholdP20": 18.2,
            "thresholdP10": 13.1
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 34.9,
            "thresholdP20": 19.8,
            "thresholdP10": 12.9
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 36.6,
            "thresholdP20": 20.6,
            "thresholdP10": 13.4
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 39.7,
            "thresholdP20": 21.2,
            "thresholdP10": 16.6
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.7,
            "accumObs": 1.1,
            "accumNorm": 39.4,
            "thresholdP20": 22.1,
            "thresholdP10": 15.4
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 11.2,
            "accumObs": 12.3,
            "accumNorm": 39.6,
            "thresholdP20": 26.2,
            "thresholdP10": 16.6
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.1,
            "accumObs": 13.4,
            "accumNorm": 40.2,
            "thresholdP20": 24.2,
            "thresholdP10": 17.7
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 41.7,
            "thresholdP20": 24.8,
            "thresholdP10": 21.4
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 44,
            "thresholdP20": 25,
            "thresholdP10": 19.8
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 42.8,
            "thresholdP20": 23.8,
            "thresholdP10": 20.2
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 46,
            "thresholdP20": 24.9,
            "thresholdP10": 20.3
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 46.3,
            "thresholdP20": 25.1,
            "thresholdP10": 20.6
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 47,
            "thresholdP20": 26.2,
            "thresholdP10": 20.7
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 48.8,
            "thresholdP20": 27.4,
            "thresholdP10": 20.9
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 48.4,
            "thresholdP20": 26.8,
            "thresholdP10": 21
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 48.9,
            "thresholdP20": 28.2,
            "thresholdP10": 24.2
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 51.8,
            "thresholdP20": 30.1,
            "thresholdP10": 25
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 51.4,
            "thresholdP20": 30.2,
            "thresholdP10": 24.4
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 50.8,
            "thresholdP20": 33.3,
            "thresholdP10": 29.6
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 53.8,
            "thresholdP20": 36.6,
            "thresholdP10": 31.1
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 52,
            "thresholdP20": 37.7,
            "thresholdP10": 35
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 55.7,
            "thresholdP20": 40.8,
            "thresholdP10": 32.1
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 58.8,
            "thresholdP20": 41.8,
            "thresholdP10": 30.4
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 59.3,
            "thresholdP20": 42.2,
            "thresholdP10": 34.1
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 13.4,
            "accumNorm": 58.5,
            "thresholdP20": 41.3,
            "thresholdP10": 37.5
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.4,
            "accumObs": 14.8,
            "accumNorm": 62.7,
            "thresholdP20": 44.9,
            "thresholdP10": 37.6
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.3,
            "accumObs": 19.1,
            "accumNorm": 64.5,
            "thresholdP20": 47,
            "thresholdP10": 38.1
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.5,
            "accumObs": 26.6,
            "accumNorm": 67.1,
            "thresholdP20": 46.8,
            "thresholdP10": 38.6
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "moho",
          "distrito": "MOHO",
          "departamento": "PUNO",
          "provincia": "MOHO",
          "lat": -15.3611,
          "lon": -69.4989,
          "altitud_msnm": 3840
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 78.9,
        "normalClimatologicaMm": 100.35,
        "anomaliaPorcentual": -21.4,
        "clasificacion": {
          "codigo": "LIGERAMENTE_BAJA",
          "etiquetaAmigable": "Lluvia Ligeramente Baja",
          "colorHex": "#d97706",
          "bgHex": "#fef3c7",
          "borderHex": "#fcd34d",
          "nivelAlerta": 0,
          "diagnostico": "En los últimos 60 días la lluvia fue ligeramente inferior a lo esperado, dentro de oscilaciones manejables.",
          "recomendacionAccion": "Seguimiento preventivo regular; la lluvia está algo por debajo de lo habitual."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 62.04,
          "limiteEscasoP20": 70.52,
          "limiteLigBajoP40": 88.86,
          "normalMedianaP50": 100.35,
          "limiteAbundanteP60": 105.64,
          "limiteExcesivoP80": 123.16
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.8,
            "accumObs": 0.8,
            "accumNorm": 22.2,
            "thresholdP20": 9.9,
            "thresholdP10": 7.6
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 1.1,
            "accumObs": 1.9,
            "accumNorm": 25.7,
            "thresholdP20": 9.4,
            "thresholdP10": 7.8
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.4,
            "accumObs": 2.3,
            "accumNorm": 26.9,
            "thresholdP20": 9.5,
            "thresholdP10": 7.8
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 2.3,
            "accumNorm": 27.5,
            "thresholdP20": 9.6,
            "thresholdP10": 7.8
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 2.3,
            "accumNorm": 29.5,
            "thresholdP20": 10.7,
            "thresholdP10": 8
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 2.3,
            "accumNorm": 29.5,
            "thresholdP20": 10.8,
            "thresholdP10": 8.9
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.1,
            "accumObs": 2.4,
            "accumNorm": 29.6,
            "thresholdP20": 10.9,
            "thresholdP10": 8.8
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 2.4,
            "accumNorm": 30.4,
            "thresholdP20": 11.7,
            "thresholdP10": 9
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 2.4,
            "accumNorm": 29.9,
            "thresholdP20": 11.9,
            "thresholdP10": 8.5
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 2.4,
            "accumNorm": 29.6,
            "thresholdP20": 12.3,
            "thresholdP10": 8.6
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.4,
            "accumObs": 2.8,
            "accumNorm": 28.7,
            "thresholdP20": 13,
            "thresholdP10": 10.2
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.9,
            "accumObs": 3.7,
            "accumNorm": 29.4,
            "thresholdP20": 15.4,
            "thresholdP10": 10.2
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0,
            "accumObs": 3.7,
            "accumNorm": 30.6,
            "thresholdP20": 15.8,
            "thresholdP10": 10.1
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2,
            "accumObs": 5.7,
            "accumNorm": 32.9,
            "thresholdP20": 15.8,
            "thresholdP10": 10.2
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.4,
            "accumObs": 8.1,
            "accumNorm": 34.8,
            "thresholdP20": 17,
            "thresholdP10": 10.2
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 5.4,
            "accumObs": 13.5,
            "accumNorm": 34.7,
            "thresholdP20": 19,
            "thresholdP10": 10.6
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 14.7,
            "accumObs": 28.2,
            "accumNorm": 34.8,
            "thresholdP20": 19.1,
            "thresholdP10": 12.7
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 6.2,
            "accumObs": 34.4,
            "accumNorm": 35.1,
            "thresholdP20": 19.5,
            "thresholdP10": 15
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 4.1,
            "accumObs": 38.5,
            "accumNorm": 36.5,
            "thresholdP20": 21.5,
            "thresholdP10": 15.2
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 0.4,
            "accumObs": 38.9,
            "accumNorm": 37.1,
            "thresholdP20": 24.1,
            "thresholdP10": 15.2
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.8,
            "accumObs": 41.7,
            "accumNorm": 38.3,
            "thresholdP20": 23.9,
            "thresholdP10": 15.2
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0,
            "accumObs": 41.7,
            "accumNorm": 38.3,
            "thresholdP20": 25,
            "thresholdP10": 15.5
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 41.7,
            "accumNorm": 40.6,
            "thresholdP20": 25.6,
            "thresholdP10": 15.6
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.9,
            "accumObs": 43.6,
            "accumNorm": 44.1,
            "thresholdP20": 26.1,
            "thresholdP10": 20.3
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 5.4,
            "accumObs": 49,
            "accumNorm": 45.1,
            "thresholdP20": 26.2,
            "thresholdP10": 20.5
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 49,
            "accumNorm": 47.2,
            "thresholdP20": 26.9,
            "thresholdP10": 23.2
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 2.9,
            "accumObs": 51.9,
            "accumNorm": 46.9,
            "thresholdP20": 28.1,
            "thresholdP10": 22.8
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.4,
            "accumObs": 52.3,
            "accumNorm": 45.2,
            "thresholdP20": 29.1,
            "thresholdP10": 23.2
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 52.3,
            "accumNorm": 47.7,
            "thresholdP20": 29.8,
            "thresholdP10": 23.2
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 52.3,
            "accumNorm": 47.6,
            "thresholdP20": 31.1,
            "thresholdP10": 23.2
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 52.7,
            "accumNorm": 47.8,
            "thresholdP20": 31.2,
            "thresholdP10": 24.3
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 52.7,
            "accumNorm": 49.4,
            "thresholdP20": 31,
            "thresholdP10": 24.3
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 52.7,
            "accumNorm": 51.1,
            "thresholdP20": 31.9,
            "thresholdP10": 24.7
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 52.7,
            "accumNorm": 53.4,
            "thresholdP20": 31.9,
            "thresholdP10": 27.3
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 52.7,
            "accumNorm": 54.1,
            "thresholdP20": 31.9,
            "thresholdP10": 27.4
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 52.7,
            "accumNorm": 54.5,
            "thresholdP20": 33.2,
            "thresholdP10": 27.8
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.7,
            "accumObs": 53.4,
            "accumNorm": 57,
            "thresholdP20": 33.7,
            "thresholdP10": 31.4
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 11.2,
            "accumObs": 64.6,
            "accumNorm": 57.4,
            "thresholdP20": 36.3,
            "thresholdP10": 32.5
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.1,
            "accumObs": 65.7,
            "accumNorm": 58.1,
            "thresholdP20": 36.3,
            "thresholdP10": 32.6
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 58.5,
            "thresholdP20": 38.2,
            "thresholdP10": 33.4
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 60,
            "thresholdP20": 39.5,
            "thresholdP10": 33.4
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 66.1,
            "thresholdP20": 40.2,
            "thresholdP10": 35.8
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 68.4,
            "thresholdP20": 40.4,
            "thresholdP10": 37.2
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 69.4,
            "thresholdP20": 40.5,
            "thresholdP10": 37.6
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 73.6,
            "thresholdP20": 41.2,
            "thresholdP10": 39
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 71.3,
            "thresholdP20": 42.6,
            "thresholdP10": 39.1
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 72.4,
            "thresholdP20": 47.8,
            "thresholdP10": 41.5
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 74.5,
            "thresholdP20": 51.2,
            "thresholdP10": 44.5
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 79.4,
            "thresholdP20": 52.5,
            "thresholdP10": 45.2
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 82.1,
            "thresholdP20": 52.1,
            "thresholdP10": 45.8
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 82.5,
            "thresholdP20": 54.4,
            "thresholdP10": 45.8
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 83.2,
            "thresholdP20": 56.4,
            "thresholdP10": 47.4
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 85,
            "thresholdP20": 58.6,
            "thresholdP10": 52.4
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 88.1,
            "thresholdP20": 60.8,
            "thresholdP10": 55.1
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 93.8,
            "thresholdP20": 62.8,
            "thresholdP10": 53
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 94.3,
            "thresholdP20": 64.8,
            "thresholdP10": 55.4
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 95.1,
            "thresholdP20": 65.6,
            "thresholdP10": 56.1
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.4,
            "accumObs": 67.1,
            "accumNorm": 94.8,
            "thresholdP20": 66.1,
            "thresholdP10": 59.9
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.3,
            "accumObs": 71.4,
            "accumNorm": 96.9,
            "thresholdP20": 68.2,
            "thresholdP10": 60.3
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.5,
            "accumObs": 78.9,
            "accumNorm": 100.4,
            "thresholdP20": 70.5,
            "thresholdP10": 62
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "moho",
          "distrito": "MOHO",
          "departamento": "PUNO",
          "provincia": "MOHO",
          "lat": -15.3611,
          "lon": -69.4989,
          "altitud_msnm": 3840
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 89.1,
        "normalClimatologicaMm": 116.3,
        "anomaliaPorcentual": -23.4,
        "clasificacion": {
          "codigo": "LIGERAMENTE_BAJA",
          "etiquetaAmigable": "Lluvia Ligeramente Baja",
          "colorHex": "#d97706",
          "bgHex": "#fef3c7",
          "borderHex": "#fcd34d",
          "nivelAlerta": 0,
          "diagnostico": "En los últimos 90 días la lluvia fue ligeramente inferior a lo esperado, dentro de oscilaciones manejables.",
          "recomendacionAccion": "Seguimiento preventivo regular; la lluvia está algo por debajo de lo habitual."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 70.76,
          "limiteEscasoP20": 82.58,
          "limiteLigBajoP40": 107.9,
          "normalMedianaP50": 116.3,
          "limiteAbundanteP60": 125.82,
          "limiteExcesivoP80": 143.8
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 46.7,
            "thresholdP20": 24.2,
            "thresholdP10": 20
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0.1,
            "accumObs": 0.1,
            "accumNorm": 45.3,
            "thresholdP20": 23.3,
            "thresholdP10": 17.7
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 44.4,
            "thresholdP20": 23.2,
            "thresholdP10": 17.2
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 44.4,
            "thresholdP20": 23.2,
            "thresholdP10": 16.9
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 43.5,
            "thresholdP20": 21.9,
            "thresholdP10": 16.2
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0.1,
            "accumNorm": 42.2,
            "thresholdP20": 19.6,
            "thresholdP10": 16
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.5,
            "accumObs": 0.6,
            "accumNorm": 41.9,
            "thresholdP20": 19.2,
            "thresholdP10": 15.6
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 39.8,
            "thresholdP20": 18.8,
            "thresholdP10": 15.5
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 36.8,
            "thresholdP20": 19.2,
            "thresholdP10": 14.6
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 35.4,
            "thresholdP20": 18.7,
            "thresholdP10": 15
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 34.8,
            "thresholdP20": 16.2,
            "thresholdP10": 15
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 34.4,
            "thresholdP20": 16,
            "thresholdP10": 14.4
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 33.9,
            "thresholdP20": 16.3,
            "thresholdP10": 14.5
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 33.2,
            "thresholdP20": 17.8,
            "thresholdP10": 15
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 30.7,
            "thresholdP20": 16.9,
            "thresholdP10": 15.4
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 28.9,
            "thresholdP20": 19,
            "thresholdP10": 15.9
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 29.8,
            "thresholdP20": 16.6,
            "thresholdP10": 15.7
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 0.4,
            "accumObs": 1,
            "accumNorm": 30.1,
            "thresholdP20": 17.7,
            "thresholdP10": 15.2
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.4,
            "accumObs": 1.4,
            "accumNorm": 29.8,
            "thresholdP20": 17.6,
            "thresholdP10": 14.4
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.2,
            "accumObs": 1.6,
            "accumNorm": 29.6,
            "thresholdP20": 17.7,
            "thresholdP10": 14.8
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 1.6,
            "accumNorm": 29.6,
            "thresholdP20": 17.7,
            "thresholdP10": 15.5
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0.9,
            "accumObs": 2.5,
            "accumNorm": 30.3,
            "thresholdP20": 17.7,
            "thresholdP10": 15.4
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 2.5,
            "accumNorm": 30.9,
            "thresholdP20": 17.2,
            "thresholdP10": 12.9
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 2.5,
            "accumNorm": 30.6,
            "thresholdP20": 19.6,
            "thresholdP10": 13.1
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.4,
            "accumObs": 3.9,
            "accumNorm": 30.2,
            "thresholdP20": 19.4,
            "thresholdP10": 13.1
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 5.4,
            "accumObs": 9.3,
            "accumNorm": 30.9,
            "thresholdP20": 19,
            "thresholdP10": 13.1
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 9.3,
            "accumNorm": 32.4,
            "thresholdP20": 20,
            "thresholdP10": 13.2
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 9.3,
            "accumNorm": 32.6,
            "thresholdP20": 19.9,
            "thresholdP10": 13.4
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 9.3,
            "accumNorm": 32.6,
            "thresholdP20": 18.7,
            "thresholdP10": 13
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.9,
            "accumObs": 10.2,
            "accumNorm": 33.1,
            "thresholdP20": 19,
            "thresholdP10": 13
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.8,
            "accumObs": 11,
            "accumNorm": 33.4,
            "thresholdP20": 19.2,
            "thresholdP10": 13
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 1.1,
            "accumObs": 12.1,
            "accumNorm": 34,
            "thresholdP20": 21.5,
            "thresholdP10": 13
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.4,
            "accumObs": 12.5,
            "accumNorm": 35,
            "thresholdP20": 22,
            "thresholdP10": 12.7
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 12.5,
            "accumNorm": 35.6,
            "thresholdP20": 20.3,
            "thresholdP10": 12.6
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 12.5,
            "accumNorm": 36.7,
            "thresholdP20": 20.4,
            "thresholdP10": 12.5
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 12.5,
            "accumNorm": 37.2,
            "thresholdP20": 17.7,
            "thresholdP10": 12.5
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.1,
            "accumObs": 12.6,
            "accumNorm": 40.6,
            "thresholdP20": 19.5,
            "thresholdP10": 12.2
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 41,
            "thresholdP20": 19.9,
            "thresholdP10": 12.2
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 41,
            "thresholdP20": 22.3,
            "thresholdP10": 12.2
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 40.7,
            "thresholdP20": 23.3,
            "thresholdP10": 12.2
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.4,
            "accumObs": 13,
            "accumNorm": 38.5,
            "thresholdP20": 23.7,
            "thresholdP10": 12.3
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.9,
            "accumObs": 13.9,
            "accumNorm": 40.6,
            "thresholdP20": 24.4,
            "thresholdP10": 12.3
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0,
            "accumObs": 13.9,
            "accumNorm": 42.3,
            "thresholdP20": 24.8,
            "thresholdP10": 12.1
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2,
            "accumObs": 15.9,
            "accumNorm": 43.2,
            "thresholdP20": 23.1,
            "thresholdP10": 11.9
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 2.4,
            "accumObs": 18.3,
            "accumNorm": 44.1,
            "thresholdP20": 24.9,
            "thresholdP10": 11.9
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 5.4,
            "accumObs": 23.7,
            "accumNorm": 45.9,
            "thresholdP20": 26.8,
            "thresholdP10": 12.9
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 14.7,
            "accumObs": 38.4,
            "accumNorm": 45.3,
            "thresholdP20": 26.7,
            "thresholdP10": 15.4
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 6.2,
            "accumObs": 44.6,
            "accumNorm": 43.9,
            "thresholdP20": 26.7,
            "thresholdP10": 16.9
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 4.1,
            "accumObs": 48.7,
            "accumNorm": 42.9,
            "thresholdP20": 27.3,
            "thresholdP10": 17.3
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 0.4,
            "accumObs": 49.1,
            "accumNorm": 43.8,
            "thresholdP20": 27.5,
            "thresholdP10": 17.7
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.8,
            "accumObs": 51.9,
            "accumNorm": 45.2,
            "thresholdP20": 29.7,
            "thresholdP10": 19.3
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0,
            "accumObs": 51.9,
            "accumNorm": 45.3,
            "thresholdP20": 30.8,
            "thresholdP10": 20.5
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 51.9,
            "accumNorm": 45.2,
            "thresholdP20": 32.6,
            "thresholdP10": 20.5
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.9,
            "accumObs": 53.8,
            "accumNorm": 48.8,
            "thresholdP20": 32.8,
            "thresholdP10": 23
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 5.4,
            "accumObs": 59.2,
            "accumNorm": 50.2,
            "thresholdP20": 35.7,
            "thresholdP10": 24.6
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 59.2,
            "accumNorm": 56.8,
            "thresholdP20": 36.4,
            "thresholdP10": 25.4
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 2.9,
            "accumObs": 62.1,
            "accumNorm": 57.8,
            "thresholdP20": 36.1,
            "thresholdP10": 27.8
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.4,
            "accumObs": 62.5,
            "accumNorm": 58.7,
            "thresholdP20": 38,
            "thresholdP10": 27.8
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 62.5,
            "accumNorm": 59.4,
            "thresholdP20": 39.8,
            "thresholdP10": 27.8
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 62.5,
            "accumNorm": 59.8,
            "thresholdP20": 40.3,
            "thresholdP10": 26.5
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 62.9,
            "accumNorm": 60.7,
            "thresholdP20": 42.5,
            "thresholdP10": 28.7
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 62.9,
            "accumNorm": 60.8,
            "thresholdP20": 42.6,
            "thresholdP10": 27.7
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 62.9,
            "accumNorm": 61.7,
            "thresholdP20": 43.1,
            "thresholdP10": 28.3
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 62.9,
            "accumNorm": 63.9,
            "thresholdP20": 44.6,
            "thresholdP10": 31
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 62.9,
            "accumNorm": 64.8,
            "thresholdP20": 45,
            "thresholdP10": 31.2
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0,
            "accumObs": 62.9,
            "accumNorm": 66.3,
            "thresholdP20": 45.5,
            "thresholdP10": 32.6
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.7,
            "accumObs": 63.6,
            "accumNorm": 66.2,
            "thresholdP20": 46.2,
            "thresholdP10": 35.4
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 11.2,
            "accumObs": 74.8,
            "accumNorm": 69.9,
            "thresholdP20": 46.5,
            "thresholdP10": 37.6
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.1,
            "accumObs": 75.9,
            "accumNorm": 70,
            "thresholdP20": 48,
            "thresholdP10": 37.7
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 70,
            "thresholdP20": 49.1,
            "thresholdP10": 37.7
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 72.8,
            "thresholdP20": 49.2,
            "thresholdP10": 42.7
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 75.1,
            "thresholdP20": 49,
            "thresholdP10": 43.9
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 76.9,
            "thresholdP20": 49.8,
            "thresholdP10": 44
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 76.5,
            "thresholdP20": 50.2,
            "thresholdP10": 44.1
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 78.8,
            "thresholdP20": 51.3,
            "thresholdP10": 44.2
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 79.1,
            "thresholdP20": 53.6,
            "thresholdP10": 44.1
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 80.7,
            "thresholdP20": 55.9,
            "thresholdP10": 48.6
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 83.3,
            "thresholdP20": 57.7,
            "thresholdP10": 53.7
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 89.5,
            "thresholdP20": 58.7,
            "thresholdP10": 54.8
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 93.9,
            "thresholdP20": 58.9,
            "thresholdP10": 54.9
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 95.4,
            "thresholdP20": 61.9,
            "thresholdP10": 54.7
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 96.5,
            "thresholdP20": 63.6,
            "thresholdP10": 57.6
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 98.1,
            "thresholdP20": 66.2,
            "thresholdP10": 58.6
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 102.2,
            "thresholdP20": 71.1,
            "thresholdP10": 57.7
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 107,
            "thresholdP20": 71.7,
            "thresholdP10": 57.4
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 109.5,
            "thresholdP20": 72.5,
            "thresholdP10": 60.5
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 75.9,
            "accumNorm": 109.9,
            "thresholdP20": 75.3,
            "thresholdP10": 61.7
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.4,
            "accumObs": 77.3,
            "accumNorm": 112.4,
            "thresholdP20": 77.4,
            "thresholdP10": 66.6
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.3,
            "accumObs": 81.6,
            "accumNorm": 114.8,
            "thresholdP20": 80.4,
            "thresholdP10": 70
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.5,
            "accumObs": 89.1,
            "accumNorm": 116.3,
            "thresholdP20": 82.6,
            "thresholdP10": 70.8
          }
        ]
      }
    }
  },
  "putina": {
    "info": {
      "id": "putina",
      "distrito": "PUTINA",
      "departamento": "PUNO",
      "provincia": "SAN ANTONIO DE PUTINA",
      "ubigeo": "210000",
      "lat": -14.9139,
      "lon": -69.8694,
      "altitud_msnm": 3878,
      "svgX": 488.9,
      "svgY": 325.2
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "putina",
          "distrito": "PUTINA",
          "departamento": "PUNO",
          "provincia": "SAN ANTONIO DE PUTINA",
          "lat": -14.9139,
          "lon": -69.8694,
          "altitud_msnm": 3878
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 29.1,
        "normalClimatologicaMm": 82.7,
        "anomaliaPorcentual": -64.8,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 29.1 mm frente a una normal de 82.7 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 53.8,
          "limiteEscasoP20": 62.76,
          "limiteLigBajoP40": 77.06,
          "normalMedianaP50": 82.7,
          "limiteAbundanteP60": 89.5,
          "limiteExcesivoP80": 104.56
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.6,
            "accumObs": 0.6,
            "accumNorm": 40.2,
            "thresholdP20": 27.7,
            "thresholdP10": 21.1
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 39.3,
            "thresholdP20": 25.4,
            "thresholdP10": 20.5
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 40.7,
            "thresholdP20": 29,
            "thresholdP10": 20.6
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 42.3,
            "thresholdP20": 29.7,
            "thresholdP10": 22.9
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 45.1,
            "thresholdP20": 30.1,
            "thresholdP10": 23.7
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.1,
            "accumObs": 0.7,
            "accumNorm": 45.2,
            "thresholdP20": 30.4,
            "thresholdP10": 26.7
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 1.6,
            "accumNorm": 47.3,
            "thresholdP20": 31.6,
            "thresholdP10": 26.3
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 14.2,
            "accumObs": 15.8,
            "accumNorm": 49.3,
            "thresholdP20": 32.3,
            "thresholdP10": 26.4
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.4,
            "accumObs": 17.2,
            "accumNorm": 49.3,
            "thresholdP20": 33.9,
            "thresholdP10": 24.9
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 50.5,
            "thresholdP20": 37.9,
            "thresholdP10": 25.3
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 50.6,
            "thresholdP20": 39.7,
            "thresholdP10": 34.7
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 50,
            "thresholdP20": 42,
            "thresholdP10": 34.2
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 52.9,
            "thresholdP20": 41.9,
            "thresholdP10": 32.8
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 55,
            "thresholdP20": 43.2,
            "thresholdP10": 32.6
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 56.5,
            "thresholdP20": 42.8,
            "thresholdP10": 34.3
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 57.8,
            "thresholdP20": 42.9,
            "thresholdP10": 40.7
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 57,
            "thresholdP20": 42.9,
            "thresholdP10": 38.1
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 60.7,
            "thresholdP20": 44.1,
            "thresholdP10": 40.7
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 63.8,
            "thresholdP20": 45.1,
            "thresholdP10": 40.9
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 62.6,
            "thresholdP20": 45.3,
            "thresholdP10": 39.9
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 62.8,
            "thresholdP20": 45.6,
            "thresholdP10": 41.3
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 65,
            "thresholdP20": 52.2,
            "thresholdP10": 43.3
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 67.2,
            "thresholdP20": 54.5,
            "thresholdP10": 45.3
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 71.1,
            "thresholdP20": 53.4,
            "thresholdP10": 44.3
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 72.4,
            "thresholdP20": 53.4,
            "thresholdP10": 48.3
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 76,
            "thresholdP20": 54.4,
            "thresholdP10": 52.6
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 76.8,
            "thresholdP20": 58.4,
            "thresholdP10": 53.8
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 2,
            "accumObs": 19.2,
            "accumNorm": 77.8,
            "thresholdP20": 62.2,
            "thresholdP10": 50.9
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.5,
            "accumObs": 23.7,
            "accumNorm": 80.7,
            "thresholdP20": 62.4,
            "thresholdP10": 54.9
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5.4,
            "accumObs": 29.1,
            "accumNorm": 82.7,
            "thresholdP20": 62.8,
            "thresholdP10": 53.8
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "putina",
          "distrito": "PUTINA",
          "departamento": "PUNO",
          "provincia": "SAN ANTONIO DE PUTINA",
          "lat": -14.9139,
          "lon": -69.8694,
          "altitud_msnm": 3878
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 74.6,
        "normalClimatologicaMm": 121.85,
        "anomaliaPorcentual": -38.8,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 74.6 mm frente a una normal de 121.85 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 83.6,
          "limiteEscasoP20": 100.9,
          "limiteLigBajoP40": 109.56,
          "normalMedianaP50": 121.85,
          "limiteAbundanteP60": 126.16,
          "limiteExcesivoP80": 148.1
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 1.1,
            "accumObs": 1.1,
            "accumNorm": 29.3,
            "thresholdP20": 12.7,
            "thresholdP10": 10.1
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.7,
            "accumObs": 1.8,
            "accumNorm": 30.9,
            "thresholdP20": 13,
            "thresholdP10": 10.5
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 1.8,
            "accumNorm": 31.9,
            "thresholdP20": 13.1,
            "thresholdP10": 10.6
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 1.8,
            "accumNorm": 32.5,
            "thresholdP20": 13.4,
            "thresholdP10": 11.5
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 1.8,
            "accumNorm": 34.2,
            "thresholdP20": 13.4,
            "thresholdP10": 11.5
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 1.8,
            "accumNorm": 34.6,
            "thresholdP20": 13.5,
            "thresholdP10": 11.6
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.3,
            "accumObs": 2.1,
            "accumNorm": 34.4,
            "thresholdP20": 15.7,
            "thresholdP10": 13.3
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 2.1,
            "accumNorm": 35.9,
            "thresholdP20": 15.2,
            "thresholdP10": 13.3
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 2.1,
            "accumNorm": 35.8,
            "thresholdP20": 17,
            "thresholdP10": 11.5
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 2.1,
            "accumNorm": 36.3,
            "thresholdP20": 17,
            "thresholdP10": 11.6
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.4,
            "accumObs": 2.5,
            "accumNorm": 36.8,
            "thresholdP20": 18.8,
            "thresholdP10": 14.3
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.8,
            "accumObs": 3.3,
            "accumNorm": 37.2,
            "thresholdP20": 18.9,
            "thresholdP10": 14.3
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0,
            "accumObs": 3.3,
            "accumNorm": 37.7,
            "thresholdP20": 19,
            "thresholdP10": 15.3
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.9,
            "accumObs": 6.2,
            "accumNorm": 40.9,
            "thresholdP20": 18.6,
            "thresholdP10": 15.6
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 4.7,
            "accumObs": 10.9,
            "accumNorm": 40.5,
            "thresholdP20": 18.7,
            "thresholdP10": 14.6
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 7.6,
            "accumObs": 18.5,
            "accumNorm": 39.9,
            "thresholdP20": 23.7,
            "thresholdP10": 16.8
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 7,
            "accumObs": 25.5,
            "accumNorm": 40.3,
            "thresholdP20": 26.5,
            "thresholdP10": 17.5
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3.4,
            "accumObs": 28.9,
            "accumNorm": 41.6,
            "thresholdP20": 26.6,
            "thresholdP10": 18.8
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 6.6,
            "accumObs": 35.5,
            "accumNorm": 43,
            "thresholdP20": 28.8,
            "thresholdP10": 20.3
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.1,
            "accumObs": 37.6,
            "accumNorm": 44.3,
            "thresholdP20": 31.1,
            "thresholdP10": 24.5
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.5,
            "accumObs": 40.1,
            "accumNorm": 46.1,
            "thresholdP20": 31.7,
            "thresholdP10": 27.3
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0,
            "accumObs": 40.1,
            "accumNorm": 46.5,
            "thresholdP20": 33.5,
            "thresholdP10": 28.1
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 40.1,
            "accumNorm": 47.7,
            "thresholdP20": 35.4,
            "thresholdP10": 28.4
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.3,
            "accumObs": 41.4,
            "accumNorm": 50.4,
            "thresholdP20": 35.4,
            "thresholdP10": 29.8
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.2,
            "accumObs": 42.6,
            "accumNorm": 50.8,
            "thresholdP20": 33.2,
            "thresholdP10": 29.8
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.1,
            "accumObs": 42.7,
            "accumNorm": 52.2,
            "thresholdP20": 33,
            "thresholdP10": 29.9
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 1.6,
            "accumObs": 44.3,
            "accumNorm": 51.9,
            "thresholdP20": 32.8,
            "thresholdP10": 29.9
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1.2,
            "accumObs": 45.5,
            "accumNorm": 54.7,
            "thresholdP20": 33.8,
            "thresholdP10": 31.4
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 45.5,
            "accumNorm": 55.4,
            "thresholdP20": 34.2,
            "thresholdP10": 32.8
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 45.5,
            "accumNorm": 57.7,
            "thresholdP20": 35,
            "thresholdP10": 32.8
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.6,
            "accumObs": 46.1,
            "accumNorm": 58.5,
            "thresholdP20": 37.3,
            "thresholdP10": 33.4
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 46.1,
            "accumNorm": 58.7,
            "thresholdP20": 38.4,
            "thresholdP10": 33.2
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 46.1,
            "accumNorm": 62.6,
            "thresholdP20": 39.1,
            "thresholdP10": 36.1
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 46.1,
            "accumNorm": 63.9,
            "thresholdP20": 41.1,
            "thresholdP10": 38.5
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 46.1,
            "accumNorm": 64,
            "thresholdP20": 42.2,
            "thresholdP10": 36.4
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.1,
            "accumObs": 46.2,
            "accumNorm": 67.7,
            "thresholdP20": 44.5,
            "thresholdP10": 36.7
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 47.1,
            "accumNorm": 71.5,
            "thresholdP20": 45.8,
            "thresholdP10": 39.5
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 14.2,
            "accumObs": 61.3,
            "accumNorm": 72.4,
            "thresholdP20": 48.4,
            "thresholdP10": 39.9
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.4,
            "accumObs": 62.7,
            "accumNorm": 74.2,
            "thresholdP20": 50.2,
            "thresholdP10": 42.5
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 76.4,
            "thresholdP20": 53.7,
            "thresholdP10": 45.9
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 79.4,
            "thresholdP20": 54.6,
            "thresholdP10": 47.8
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 81.3,
            "thresholdP20": 54.6,
            "thresholdP10": 51.5
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 84.5,
            "thresholdP20": 57.3,
            "thresholdP10": 53.8
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 85,
            "thresholdP20": 58.1,
            "thresholdP10": 53.6
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 86.8,
            "thresholdP20": 61.2,
            "thresholdP10": 52.7
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 86.3,
            "thresholdP20": 61.3,
            "thresholdP10": 57.4
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 85.5,
            "thresholdP20": 65.9,
            "thresholdP10": 58.4
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 85.7,
            "thresholdP20": 71,
            "thresholdP10": 62
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 92.1,
            "thresholdP20": 70.4,
            "thresholdP10": 65.5
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 91.2,
            "thresholdP20": 74.3,
            "thresholdP10": 65.9
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 92.3,
            "thresholdP20": 75.1,
            "thresholdP10": 70.1
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 93.9,
            "thresholdP20": 76.9,
            "thresholdP10": 72.4
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 96.1,
            "thresholdP20": 79.4,
            "thresholdP10": 75.6
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 104.7,
            "thresholdP20": 82.2,
            "thresholdP10": 77.8
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 109.7,
            "thresholdP20": 83.5,
            "thresholdP10": 77.7
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 114.9,
            "thresholdP20": 84.8,
            "thresholdP10": 81
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 114.6,
            "thresholdP20": 88.3,
            "thresholdP10": 83.5
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 2,
            "accumObs": 64.7,
            "accumNorm": 114.1,
            "thresholdP20": 94.2,
            "thresholdP10": 83.6
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.5,
            "accumObs": 69.2,
            "accumNorm": 114.2,
            "thresholdP20": 97,
            "thresholdP10": 83.4
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5.4,
            "accumObs": 74.6,
            "accumNorm": 121.9,
            "thresholdP20": 100.9,
            "thresholdP10": 83.6
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "putina",
          "distrito": "PUTINA",
          "departamento": "PUNO",
          "provincia": "SAN ANTONIO DE PUTINA",
          "lat": -14.9139,
          "lon": -69.8694,
          "altitud_msnm": 3878
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 86.4,
        "normalClimatologicaMm": 135.75,
        "anomaliaPorcentual": -36.4,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 86.4 mm frente a una normal de 135.75 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 95.17,
          "limiteEscasoP20": 111.46,
          "limiteLigBajoP40": 129.38,
          "normalMedianaP50": 135.75,
          "limiteAbundanteP60": 150,
          "limiteExcesivoP80": 172.3
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 48.7,
            "thresholdP20": 34.6,
            "thresholdP10": 31
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 47.2,
            "thresholdP20": 34,
            "thresholdP10": 26.8
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 45.4,
            "thresholdP20": 35.7,
            "thresholdP10": 23.6
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 44.8,
            "thresholdP20": 35.4,
            "thresholdP10": 23.6
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 44.3,
            "thresholdP20": 34.5,
            "thresholdP10": 23.2
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 43.3,
            "thresholdP20": 33.5,
            "thresholdP10": 23
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.5,
            "accumObs": 0.7,
            "accumNorm": 41.2,
            "thresholdP20": 31.3,
            "thresholdP10": 22.4
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0.3,
            "accumObs": 1,
            "accumNorm": 38.5,
            "thresholdP20": 31,
            "thresholdP10": 20.8
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 39.9,
            "thresholdP20": 25.4,
            "thresholdP10": 18.7
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 35.6,
            "thresholdP20": 23.2,
            "thresholdP10": 19.1
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 35.5,
            "thresholdP20": 22.1,
            "thresholdP10": 20
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 34.1,
            "thresholdP20": 24,
            "thresholdP10": 17.1
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 33.8,
            "thresholdP20": 23.4,
            "thresholdP10": 17
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 34.1,
            "thresholdP20": 24.1,
            "thresholdP10": 19.1
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 32.5,
            "thresholdP20": 24.5,
            "thresholdP10": 19.4
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 32.4,
            "thresholdP20": 25.6,
            "thresholdP10": 17.6
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 1,
            "accumNorm": 32.5,
            "thresholdP20": 23.9,
            "thresholdP10": 17.3
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 0.4,
            "accumObs": 1.4,
            "accumNorm": 33,
            "thresholdP20": 23.8,
            "thresholdP10": 18.6
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.5,
            "accumObs": 1.9,
            "accumNorm": 33.2,
            "thresholdP20": 23,
            "thresholdP10": 20.4
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.8,
            "accumObs": 2.7,
            "accumNorm": 33.1,
            "thresholdP20": 21.6,
            "thresholdP10": 20.5
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 2.7,
            "accumNorm": 33,
            "thresholdP20": 22.2,
            "thresholdP10": 20
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0.9,
            "accumObs": 3.6,
            "accumNorm": 33,
            "thresholdP20": 22.6,
            "thresholdP10": 18.6
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 3.6,
            "accumNorm": 33.6,
            "thresholdP20": 22.6,
            "thresholdP10": 16.6
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0.1,
            "accumObs": 3.7,
            "accumNorm": 36,
            "thresholdP20": 22.6,
            "thresholdP10": 16.6
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.3,
            "accumObs": 5,
            "accumNorm": 37,
            "thresholdP20": 22.6,
            "thresholdP10": 16.5
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 5.9,
            "accumObs": 10.9,
            "accumNorm": 37.1,
            "thresholdP20": 22.6,
            "thresholdP10": 16.5
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 10.9,
            "accumNorm": 36.8,
            "thresholdP20": 23.5,
            "thresholdP10": 16.5
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 10.9,
            "accumNorm": 38.3,
            "thresholdP20": 23,
            "thresholdP10": 17.3
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 10.9,
            "accumNorm": 38.6,
            "thresholdP20": 22.6,
            "thresholdP10": 17.2
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.9,
            "accumObs": 11.8,
            "accumNorm": 37.9,
            "thresholdP20": 23.2,
            "thresholdP10": 17.1
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 1.1,
            "accumObs": 12.9,
            "accumNorm": 38,
            "thresholdP20": 23.1,
            "thresholdP10": 17.1
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.7,
            "accumObs": 13.6,
            "accumNorm": 40,
            "thresholdP20": 23.8,
            "thresholdP10": 16.9
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 13.6,
            "accumNorm": 40.5,
            "thresholdP20": 24.1,
            "thresholdP10": 16.8
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 13.6,
            "accumNorm": 40.5,
            "thresholdP20": 23.4,
            "thresholdP10": 16.6
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 13.6,
            "accumNorm": 40.8,
            "thresholdP20": 23.4,
            "thresholdP10": 16.5
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 13.6,
            "accumNorm": 40.3,
            "thresholdP20": 20.7,
            "thresholdP10": 16.3
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.3,
            "accumObs": 13.9,
            "accumNorm": 40.7,
            "thresholdP20": 21.3,
            "thresholdP10": 16.1
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 13.9,
            "accumNorm": 41.1,
            "thresholdP20": 21.1,
            "thresholdP10": 16.1
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 13.9,
            "accumNorm": 42.3,
            "thresholdP20": 23.4,
            "thresholdP10": 16.1
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 13.9,
            "accumNorm": 45,
            "thresholdP20": 23.4,
            "thresholdP10": 16.1
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.4,
            "accumObs": 14.3,
            "accumNorm": 46.7,
            "thresholdP20": 23.7,
            "thresholdP10": 17.2
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.8,
            "accumObs": 15.1,
            "accumNorm": 48.4,
            "thresholdP20": 25.3,
            "thresholdP10": 17.4
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0,
            "accumObs": 15.1,
            "accumNorm": 51,
            "thresholdP20": 25.9,
            "thresholdP10": 17.9
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.9,
            "accumObs": 18,
            "accumNorm": 53.9,
            "thresholdP20": 25.9,
            "thresholdP10": 17.6
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 4.7,
            "accumObs": 22.7,
            "accumNorm": 53.9,
            "thresholdP20": 25.2,
            "thresholdP10": 19.7
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 7.6,
            "accumObs": 30.3,
            "accumNorm": 53.3,
            "thresholdP20": 28.8,
            "thresholdP10": 21.8
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 7,
            "accumObs": 37.3,
            "accumNorm": 53.9,
            "thresholdP20": 34,
            "thresholdP10": 21.4
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3.4,
            "accumObs": 40.7,
            "accumNorm": 53.2,
            "thresholdP20": 33.9,
            "thresholdP10": 22.1
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 6.6,
            "accumObs": 47.3,
            "accumNorm": 52.8,
            "thresholdP20": 34.4,
            "thresholdP10": 22.2
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.1,
            "accumObs": 49.4,
            "accumNorm": 52.6,
            "thresholdP20": 35.6,
            "thresholdP10": 29.1
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.5,
            "accumObs": 51.9,
            "accumNorm": 53.4,
            "thresholdP20": 37.8,
            "thresholdP10": 29.6
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0,
            "accumObs": 51.9,
            "accumNorm": 54.5,
            "thresholdP20": 38.3,
            "thresholdP10": 30.6
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 51.9,
            "accumNorm": 56.1,
            "thresholdP20": 39,
            "thresholdP10": 31.6
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.3,
            "accumObs": 53.2,
            "accumNorm": 56.9,
            "thresholdP20": 41,
            "thresholdP10": 36
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.2,
            "accumObs": 54.4,
            "accumNorm": 58.9,
            "thresholdP20": 44.1,
            "thresholdP10": 36.3
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0.1,
            "accumObs": 54.5,
            "accumNorm": 61.3,
            "thresholdP20": 45.2,
            "thresholdP10": 37.5
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 1.6,
            "accumObs": 56.1,
            "accumNorm": 61.1,
            "thresholdP20": 45.3,
            "thresholdP10": 37.6
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1.2,
            "accumObs": 57.3,
            "accumNorm": 63.4,
            "thresholdP20": 46.7,
            "thresholdP10": 37.7
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 57.3,
            "accumNorm": 67.2,
            "thresholdP20": 49.9,
            "thresholdP10": 37.7
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 57.3,
            "accumNorm": 69.8,
            "thresholdP20": 53.6,
            "thresholdP10": 37.6
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.6,
            "accumObs": 57.9,
            "accumNorm": 69,
            "thresholdP20": 55.1,
            "thresholdP10": 39.8
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 57.9,
            "accumNorm": 71.9,
            "thresholdP20": 56.1,
            "thresholdP10": 40.6
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 57.9,
            "accumNorm": 73.3,
            "thresholdP20": 57.1,
            "thresholdP10": 43.6
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 57.9,
            "accumNorm": 73.8,
            "thresholdP20": 57.1,
            "thresholdP10": 43.8
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 57.9,
            "accumNorm": 77,
            "thresholdP20": 57.2,
            "thresholdP10": 43.8
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.1,
            "accumObs": 58,
            "accumNorm": 80.7,
            "thresholdP20": 57.6,
            "thresholdP10": 46.4
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 58.9,
            "accumNorm": 83.1,
            "thresholdP20": 62.1,
            "thresholdP10": 47.6
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 14.2,
            "accumObs": 73.1,
            "accumNorm": 82.5,
            "thresholdP20": 61.9,
            "thresholdP10": 49
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.4,
            "accumObs": 74.5,
            "accumNorm": 83.2,
            "thresholdP20": 63.3,
            "thresholdP10": 49
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 84,
            "thresholdP20": 65,
            "thresholdP10": 51.2
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 86.6,
            "thresholdP20": 66.1,
            "thresholdP10": 57
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 88.2,
            "thresholdP20": 66.3,
            "thresholdP10": 63.9
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 91.1,
            "thresholdP20": 68.4,
            "thresholdP10": 64.3
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 88.7,
            "thresholdP20": 69.2,
            "thresholdP10": 64.6
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 91.8,
            "thresholdP20": 70.5,
            "thresholdP10": 65
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 93,
            "thresholdP20": 71.6,
            "thresholdP10": 64.5
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 95.2,
            "thresholdP20": 71.8,
            "thresholdP10": 68.9
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 99,
            "thresholdP20": 77.8,
            "thresholdP10": 71.9
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 103.3,
            "thresholdP20": 82.2,
            "thresholdP10": 72.4
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 104.9,
            "thresholdP20": 82.3,
            "thresholdP10": 72.9
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 105,
            "thresholdP20": 82.9,
            "thresholdP10": 77.7
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 107,
            "thresholdP20": 86,
            "thresholdP10": 80
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 114,
            "thresholdP20": 89.7,
            "thresholdP10": 82.4
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 119.7,
            "thresholdP20": 90,
            "thresholdP10": 82.9
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 123.6,
            "thresholdP20": 91.1,
            "thresholdP10": 83.9
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 125.9,
            "thresholdP20": 96.9,
            "thresholdP10": 87.7
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 74.5,
            "accumNorm": 128.3,
            "thresholdP20": 98.7,
            "thresholdP10": 91.1
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 2,
            "accumObs": 76.5,
            "accumNorm": 128.1,
            "thresholdP20": 107.9,
            "thresholdP10": 94.2
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.5,
            "accumObs": 81,
            "accumNorm": 132.3,
            "thresholdP20": 110.5,
            "thresholdP10": 94.5
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5.4,
            "accumObs": 86.4,
            "accumNorm": 135.8,
            "thresholdP20": 111.5,
            "thresholdP10": 95.2
          }
        ]
      }
    }
  },
  "macusani": {
    "info": {
      "id": "macusani",
      "distrito": "MACUSANI",
      "departamento": "PUNO",
      "provincia": "CARABAYA",
      "ubigeo": "210000",
      "lat": -14.0667,
      "lon": -70.4333,
      "altitud_msnm": 4315,
      "svgX": 426.7,
      "svgY": 254.8
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "macusani",
          "distrito": "MACUSANI",
          "departamento": "PUNO",
          "provincia": "CARABAYA",
          "lat": -14.0667,
          "lon": -70.4333,
          "altitud_msnm": 4315
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 56,
        "normalClimatologicaMm": 125.7,
        "anomaliaPorcentual": -55.4,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 56 mm frente a una normal de 125.7 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 99.73,
          "limiteEscasoP20": 106.38,
          "limiteLigBajoP40": 119.36,
          "normalMedianaP50": 125.7,
          "limiteAbundanteP60": 134.28,
          "limiteExcesivoP80": 142.22
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 3.5,
            "accumObs": 3.5,
            "accumNorm": 82.8,
            "thresholdP20": 68,
            "thresholdP10": 45.9
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 1.3,
            "accumObs": 4.8,
            "accumNorm": 84.3,
            "thresholdP20": 68.3,
            "thresholdP10": 47.3
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.4,
            "accumObs": 5.2,
            "accumNorm": 87.9,
            "thresholdP20": 67,
            "thresholdP10": 51.1
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.2,
            "accumObs": 5.4,
            "accumNorm": 88,
            "thresholdP20": 71.4,
            "thresholdP10": 51.8
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 5.4,
            "accumNorm": 89,
            "thresholdP20": 75.5,
            "thresholdP10": 51.7
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.6,
            "accumObs": 7,
            "accumNorm": 92.1,
            "thresholdP20": 81.2,
            "thresholdP10": 58.3
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 2.8,
            "accumObs": 9.8,
            "accumNorm": 93.2,
            "thresholdP20": 80.6,
            "thresholdP10": 59.2
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.7,
            "accumObs": 15.5,
            "accumNorm": 96.7,
            "thresholdP20": 82.3,
            "thresholdP10": 59.2
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 3.4,
            "accumObs": 18.9,
            "accumNorm": 100.2,
            "thresholdP20": 85.4,
            "thresholdP10": 59.3
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 18.9,
            "accumNorm": 101,
            "thresholdP20": 85.5,
            "thresholdP10": 58.5
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0.3,
            "accumObs": 19.2,
            "accumNorm": 101.9,
            "thresholdP20": 84,
            "thresholdP10": 58.5
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0.1,
            "accumObs": 19.3,
            "accumNorm": 104.2,
            "thresholdP20": 86.1,
            "thresholdP10": 57.8
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0.5,
            "accumObs": 19.8,
            "accumNorm": 106,
            "thresholdP20": 87.5,
            "thresholdP10": 58.5
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 1.5,
            "accumObs": 21.3,
            "accumNorm": 106.2,
            "thresholdP20": 93.1,
            "thresholdP10": 59.3
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 1.1,
            "accumObs": 22.4,
            "accumNorm": 109.1,
            "thresholdP20": 96.8,
            "thresholdP10": 58.7
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.6,
            "accumObs": 23,
            "accumNorm": 110.8,
            "thresholdP20": 97.3,
            "thresholdP10": 61
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 1.5,
            "accumObs": 24.5,
            "accumNorm": 113.9,
            "thresholdP20": 99,
            "thresholdP10": 66.6
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 2.4,
            "accumObs": 26.9,
            "accumNorm": 115.1,
            "thresholdP20": 100.6,
            "thresholdP10": 66.4
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 1.7,
            "accumObs": 28.6,
            "accumNorm": 114.9,
            "thresholdP20": 101.9,
            "thresholdP10": 67.2
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 2.6,
            "accumObs": 31.2,
            "accumNorm": 116.2,
            "thresholdP20": 100.7,
            "thresholdP10": 72.6
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 1.9,
            "accumObs": 33.1,
            "accumNorm": 118.3,
            "thresholdP20": 97,
            "thresholdP10": 72.2
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.8,
            "accumObs": 33.9,
            "accumNorm": 117,
            "thresholdP20": 102.8,
            "thresholdP10": 74.7
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0.9,
            "accumObs": 34.8,
            "accumNorm": 119.6,
            "thresholdP20": 105.6,
            "thresholdP10": 78.4
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 1.1,
            "accumObs": 35.9,
            "accumNorm": 121.6,
            "thresholdP20": 104.8,
            "thresholdP10": 82.4
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 2.7,
            "accumObs": 38.6,
            "accumNorm": 121.1,
            "thresholdP20": 105.6,
            "thresholdP10": 84.9
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.3,
            "accumObs": 38.9,
            "accumNorm": 120.8,
            "thresholdP20": 106.1,
            "thresholdP10": 86.2
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.8,
            "accumObs": 39.7,
            "accumNorm": 123.8,
            "thresholdP20": 107.2,
            "thresholdP10": 89.1
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 6.1,
            "accumObs": 45.8,
            "accumNorm": 121.4,
            "thresholdP20": 109.5,
            "thresholdP10": 95.7
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 5.2,
            "accumObs": 51,
            "accumNorm": 125,
            "thresholdP20": 105,
            "thresholdP10": 96.9
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5,
            "accumObs": 56,
            "accumNorm": 125.7,
            "thresholdP20": 106.4,
            "thresholdP10": 99.7
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "macusani",
          "distrito": "MACUSANI",
          "departamento": "PUNO",
          "provincia": "CARABAYA",
          "lat": -14.0667,
          "lon": -70.4333,
          "altitud_msnm": 4315
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 146,
        "normalClimatologicaMm": 211.65,
        "anomaliaPorcentual": -31,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 60 días se registró una lluvia escasa (-31% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 135.34,
          "limiteEscasoP20": 182.2,
          "limiteLigBajoP40": 200.36,
          "normalMedianaP50": 211.65,
          "limiteAbundanteP60": 225.28,
          "limiteExcesivoP80": 236.96
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 3.8,
            "accumObs": 3.8,
            "accumNorm": 91.1,
            "thresholdP20": 68.7,
            "thresholdP10": 46
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 8,
            "accumObs": 11.8,
            "accumNorm": 89.9,
            "thresholdP20": 68.3,
            "thresholdP10": 46.1
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 11.8,
            "accumNorm": 91.9,
            "thresholdP20": 71.1,
            "thresholdP10": 47.5
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 11.8,
            "accumNorm": 92.3,
            "thresholdP20": 73.4,
            "thresholdP10": 47.9
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0.7,
            "accumObs": 12.5,
            "accumNorm": 93.4,
            "thresholdP20": 75.8,
            "thresholdP10": 47
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.7,
            "accumObs": 13.2,
            "accumNorm": 92.9,
            "thresholdP20": 77.2,
            "thresholdP10": 48.6
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 1.2,
            "accumObs": 14.4,
            "accumNorm": 95.9,
            "thresholdP20": 78.7,
            "thresholdP10": 51.4
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 2.2,
            "accumObs": 16.6,
            "accumNorm": 99.2,
            "thresholdP20": 76.7,
            "thresholdP10": 53.8
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 1.1,
            "accumObs": 17.7,
            "accumNorm": 98.4,
            "thresholdP20": 70,
            "thresholdP10": 58.5
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 4.1,
            "accumObs": 21.8,
            "accumNorm": 96.1,
            "thresholdP20": 70.4,
            "thresholdP10": 62.8
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 3.9,
            "accumObs": 25.7,
            "accumNorm": 100.1,
            "thresholdP20": 71,
            "thresholdP10": 63.1
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.9,
            "accumObs": 27.6,
            "accumNorm": 100.8,
            "thresholdP20": 71.3,
            "thresholdP10": 63.8
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 2.2,
            "accumObs": 29.8,
            "accumNorm": 102,
            "thresholdP20": 75.2,
            "thresholdP10": 67
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 4.4,
            "accumObs": 34.2,
            "accumNorm": 103.1,
            "thresholdP20": 77.3,
            "thresholdP10": 67.3
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 7.5,
            "accumObs": 41.7,
            "accumNorm": 104.8,
            "thresholdP20": 80,
            "thresholdP10": 68.2
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.2,
            "accumObs": 45.9,
            "accumNorm": 107,
            "thresholdP20": 81.1,
            "thresholdP10": 68.3
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 5.6,
            "accumObs": 51.5,
            "accumNorm": 105.9,
            "thresholdP20": 81,
            "thresholdP10": 72.8
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 5.5,
            "accumObs": 57,
            "accumNorm": 107,
            "thresholdP20": 82.5,
            "thresholdP10": 75.7
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 4.5,
            "accumObs": 61.5,
            "accumNorm": 105.9,
            "thresholdP20": 83.8,
            "thresholdP10": 76.3
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 5,
            "accumObs": 66.5,
            "accumNorm": 108.6,
            "thresholdP20": 88.3,
            "thresholdP10": 77.1
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 4.6,
            "accumObs": 71.1,
            "accumNorm": 110,
            "thresholdP20": 87.8,
            "thresholdP10": 77.2
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 2.3,
            "accumObs": 73.4,
            "accumNorm": 113.4,
            "thresholdP20": 88.7,
            "thresholdP10": 76.8
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1.9,
            "accumObs": 75.3,
            "accumNorm": 115.6,
            "thresholdP20": 90.3,
            "thresholdP10": 75.4
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 2.4,
            "accumObs": 77.7,
            "accumNorm": 118.6,
            "thresholdP20": 95.4,
            "thresholdP10": 72.8
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 4.3,
            "accumObs": 82,
            "accumNorm": 122.2,
            "thresholdP20": 100.6,
            "thresholdP10": 73.1
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.1,
            "accumObs": 84.1,
            "accumNorm": 124.3,
            "thresholdP20": 101.9,
            "thresholdP10": 74.3
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.1,
            "accumObs": 88.2,
            "accumNorm": 126.8,
            "thresholdP20": 100.9,
            "thresholdP10": 75.2
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1.3,
            "accumObs": 89.5,
            "accumNorm": 130,
            "thresholdP20": 101.9,
            "thresholdP10": 68.8
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0.2,
            "accumObs": 89.7,
            "accumNorm": 132.4,
            "thresholdP20": 109.1,
            "thresholdP10": 69.1
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0.3,
            "accumObs": 90,
            "accumNorm": 136.2,
            "thresholdP20": 111.7,
            "thresholdP10": 70.9
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 3.5,
            "accumObs": 93.5,
            "accumNorm": 137.9,
            "thresholdP20": 110.1,
            "thresholdP10": 75.8
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 1.3,
            "accumObs": 94.8,
            "accumNorm": 138.7,
            "thresholdP20": 109.7,
            "thresholdP10": 76.9
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.4,
            "accumObs": 95.2,
            "accumNorm": 140.7,
            "thresholdP20": 112.6,
            "thresholdP10": 81.2
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.2,
            "accumObs": 95.4,
            "accumNorm": 141.6,
            "thresholdP20": 117.3,
            "thresholdP10": 82.9
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 95.4,
            "accumNorm": 144.1,
            "thresholdP20": 121.9,
            "thresholdP10": 86.5
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.6,
            "accumObs": 97,
            "accumNorm": 146.2,
            "thresholdP20": 130.4,
            "thresholdP10": 91.9
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 2.8,
            "accumObs": 99.8,
            "accumNorm": 150.4,
            "thresholdP20": 133.1,
            "thresholdP10": 94.5
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.7,
            "accumObs": 105.5,
            "accumNorm": 156.3,
            "thresholdP20": 136.4,
            "thresholdP10": 93.6
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 3.4,
            "accumObs": 108.9,
            "accumNorm": 160.6,
            "thresholdP20": 140.1,
            "thresholdP10": 93.7
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 108.9,
            "accumNorm": 165.9,
            "thresholdP20": 140.9,
            "thresholdP10": 93.7
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0.3,
            "accumObs": 109.2,
            "accumNorm": 167.9,
            "thresholdP20": 139.5,
            "thresholdP10": 93.4
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0.1,
            "accumObs": 109.3,
            "accumNorm": 170.6,
            "thresholdP20": 140.9,
            "thresholdP10": 92.6
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0.5,
            "accumObs": 109.8,
            "accumNorm": 173.6,
            "thresholdP20": 144.8,
            "thresholdP10": 93.1
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 1.5,
            "accumObs": 111.3,
            "accumNorm": 175.8,
            "thresholdP20": 150.9,
            "thresholdP10": 93.7
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 1.1,
            "accumObs": 112.4,
            "accumNorm": 179.2,
            "thresholdP20": 152.7,
            "thresholdP10": 93.6
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.6,
            "accumObs": 113,
            "accumNorm": 183.9,
            "thresholdP20": 157,
            "thresholdP10": 96.3
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 1.5,
            "accumObs": 114.5,
            "accumNorm": 184.3,
            "thresholdP20": 158.2,
            "thresholdP10": 102
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 2.4,
            "accumObs": 116.9,
            "accumNorm": 182.2,
            "thresholdP20": 160,
            "thresholdP10": 102.6
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 1.7,
            "accumObs": 118.6,
            "accumNorm": 182.9,
            "thresholdP20": 159.6,
            "thresholdP10": 103.7
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 2.6,
            "accumObs": 121.2,
            "accumNorm": 188.8,
            "thresholdP20": 156.7,
            "thresholdP10": 115.2
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 1.9,
            "accumObs": 123.1,
            "accumNorm": 193,
            "thresholdP20": 160,
            "thresholdP10": 115.4
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.8,
            "accumObs": 123.9,
            "accumNorm": 195.6,
            "thresholdP20": 161.7,
            "thresholdP10": 118.7
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0.9,
            "accumObs": 124.8,
            "accumNorm": 202.8,
            "thresholdP20": 166.2,
            "thresholdP10": 120.2
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 1.1,
            "accumObs": 125.9,
            "accumNorm": 204.3,
            "thresholdP20": 170.6,
            "thresholdP10": 125.3
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 2.7,
            "accumObs": 128.6,
            "accumNorm": 205.2,
            "thresholdP20": 173.2,
            "thresholdP10": 127.5
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.3,
            "accumObs": 128.9,
            "accumNorm": 210.4,
            "thresholdP20": 177.2,
            "thresholdP10": 125.9
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.8,
            "accumObs": 129.7,
            "accumNorm": 211.6,
            "thresholdP20": 179.7,
            "thresholdP10": 129.2
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 6.1,
            "accumObs": 135.8,
            "accumNorm": 211.3,
            "thresholdP20": 181.9,
            "thresholdP10": 126
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 5.2,
            "accumObs": 141,
            "accumNorm": 210.8,
            "thresholdP20": 181.9,
            "thresholdP10": 134.2
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5,
            "accumObs": 146,
            "accumNorm": 211.7,
            "thresholdP20": 182.2,
            "thresholdP10": 135.3
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "macusani",
          "distrito": "MACUSANI",
          "departamento": "PUNO",
          "provincia": "CARABAYA",
          "lat": -14.0667,
          "lon": -70.4333,
          "altitud_msnm": 4315
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 214.1,
        "normalClimatologicaMm": 275,
        "anomaliaPorcentual": -22.1,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 90 días se registró una lluvia escasa (-22.1% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 173.97,
          "limiteEscasoP20": 220.2,
          "limiteLigBajoP40": 256.7,
          "normalMedianaP50": 275,
          "limiteAbundanteP60": 279.86,
          "limiteExcesivoP80": 286.82
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0.5,
            "accumObs": 0.5,
            "accumNorm": 154.8,
            "thresholdP20": 110.5,
            "thresholdP10": 99.6
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0.5,
            "accumNorm": 153.1,
            "thresholdP20": 108.8,
            "thresholdP10": 97.9
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0.5,
            "accumNorm": 153.3,
            "thresholdP20": 108.3,
            "thresholdP10": 92.3
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0.5,
            "accumNorm": 151.9,
            "thresholdP20": 104.6,
            "thresholdP10": 90
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0.5,
            "accumObs": 1,
            "accumNorm": 151.4,
            "thresholdP20": 104.2,
            "thresholdP10": 89.2
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0.3,
            "accumObs": 1.3,
            "accumNorm": 149.6,
            "thresholdP20": 103.7,
            "thresholdP10": 87.7
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 2.8,
            "accumObs": 4.1,
            "accumNorm": 144,
            "thresholdP20": 102.9,
            "thresholdP10": 87.6
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 1.1,
            "accumObs": 5.2,
            "accumNorm": 143.2,
            "thresholdP20": 102.2,
            "thresholdP10": 88.8
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 4.5,
            "accumObs": 9.7,
            "accumNorm": 140.8,
            "thresholdP20": 104.7,
            "thresholdP10": 87.8
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0.2,
            "accumObs": 9.9,
            "accumNorm": 140.1,
            "thresholdP20": 104.5,
            "thresholdP10": 84.3
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 9.9,
            "accumNorm": 139,
            "thresholdP20": 104.3,
            "thresholdP10": 82.4
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0.3,
            "accumObs": 10.2,
            "accumNorm": 138.2,
            "thresholdP20": 103.2,
            "thresholdP10": 84.6
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0.2,
            "accumObs": 10.4,
            "accumNorm": 138.4,
            "thresholdP20": 102.3,
            "thresholdP10": 83.3
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0.1,
            "accumObs": 10.5,
            "accumNorm": 134.7,
            "thresholdP20": 101.1,
            "thresholdP10": 85.7
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 10.5,
            "accumNorm": 135.2,
            "thresholdP20": 106.2,
            "thresholdP10": 85.4
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0.3,
            "accumObs": 10.8,
            "accumNorm": 137.7,
            "thresholdP20": 109.6,
            "thresholdP10": 84.6
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 2.6,
            "accumObs": 13.4,
            "accumNorm": 137.8,
            "thresholdP20": 108.6,
            "thresholdP10": 83
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 7.6,
            "accumObs": 21,
            "accumNorm": 132.4,
            "thresholdP20": 102.4,
            "thresholdP10": 82
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 2.8,
            "accumObs": 23.8,
            "accumNorm": 128.2,
            "thresholdP20": 101.6,
            "thresholdP10": 83
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 2.2,
            "accumObs": 26,
            "accumNorm": 125.2,
            "thresholdP20": 102.3,
            "thresholdP10": 84.2
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0.3,
            "accumObs": 26.3,
            "accumNorm": 125.4,
            "thresholdP20": 102.8,
            "thresholdP10": 84.5
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0.9,
            "accumObs": 27.2,
            "accumNorm": 125.8,
            "thresholdP20": 105.1,
            "thresholdP10": 83.9
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 27.2,
            "accumNorm": 124.5,
            "thresholdP20": 108.9,
            "thresholdP10": 84
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 2.7,
            "accumObs": 29.9,
            "accumNorm": 124.4,
            "thresholdP20": 111.5,
            "thresholdP10": 86
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 15.1,
            "accumObs": 45,
            "accumNorm": 125.9,
            "thresholdP20": 112.6,
            "thresholdP10": 87.5
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 20.7,
            "accumObs": 65.7,
            "accumNorm": 128.8,
            "thresholdP20": 111.3,
            "thresholdP10": 91
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 130.3,
            "thresholdP20": 110.1,
            "thresholdP10": 90.7
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 65.7,
            "accumNorm": 130.1,
            "thresholdP20": 110.5,
            "thresholdP10": 100.1
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0.2,
            "accumObs": 65.9,
            "accumNorm": 126.4,
            "thresholdP20": 110.6,
            "thresholdP10": 99.8
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 2.2,
            "accumObs": 68.1,
            "accumNorm": 125.6,
            "thresholdP20": 108.4,
            "thresholdP10": 97.3
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 3.8,
            "accumObs": 71.9,
            "accumNorm": 126.8,
            "thresholdP20": 109.8,
            "thresholdP10": 84.6
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 8,
            "accumObs": 79.9,
            "accumNorm": 127.7,
            "thresholdP20": 108.7,
            "thresholdP10": 79.5
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 131.7,
            "thresholdP20": 107.1,
            "thresholdP10": 78.4
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 132.9,
            "thresholdP20": 109.6,
            "thresholdP10": 74.4
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0.7,
            "accumObs": 80.6,
            "accumNorm": 133,
            "thresholdP20": 106.9,
            "thresholdP10": 74.8
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.7,
            "accumObs": 81.3,
            "accumNorm": 131.7,
            "thresholdP20": 105.9,
            "thresholdP10": 73
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 1.2,
            "accumObs": 82.5,
            "accumNorm": 133.8,
            "thresholdP20": 107.8,
            "thresholdP10": 75.5
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 2.2,
            "accumObs": 84.7,
            "accumNorm": 135.4,
            "thresholdP20": 108.7,
            "thresholdP10": 78.1
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 1.1,
            "accumObs": 85.8,
            "accumNorm": 136.4,
            "thresholdP20": 108.9,
            "thresholdP10": 82.4
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 4.1,
            "accumObs": 89.9,
            "accumNorm": 138.1,
            "thresholdP20": 111.1,
            "thresholdP10": 73.5
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 3.9,
            "accumObs": 93.8,
            "accumNorm": 137.3,
            "thresholdP20": 114.9,
            "thresholdP10": 73.1
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.9,
            "accumObs": 95.7,
            "accumNorm": 138.1,
            "thresholdP20": 118.9,
            "thresholdP10": 73.2
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 2.2,
            "accumObs": 97.9,
            "accumNorm": 141,
            "thresholdP20": 117.1,
            "thresholdP10": 73.1
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 4.4,
            "accumObs": 102.3,
            "accumNorm": 142.7,
            "thresholdP20": 114.7,
            "thresholdP10": 73.1
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 7.5,
            "accumObs": 109.8,
            "accumNorm": 141.8,
            "thresholdP20": 114.2,
            "thresholdP10": 72.7
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.2,
            "accumObs": 114,
            "accumNorm": 142.5,
            "thresholdP20": 116.3,
            "thresholdP10": 73.5
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 5.6,
            "accumObs": 119.6,
            "accumNorm": 145.2,
            "thresholdP20": 114.4,
            "thresholdP10": 77.3
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 5.5,
            "accumObs": 125.1,
            "accumNorm": 144.2,
            "thresholdP20": 116.1,
            "thresholdP10": 80.9
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 4.5,
            "accumObs": 129.6,
            "accumNorm": 147,
            "thresholdP20": 116.8,
            "thresholdP10": 83.7
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 5,
            "accumObs": 134.6,
            "accumNorm": 148.4,
            "thresholdP20": 118.7,
            "thresholdP10": 85.6
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 4.6,
            "accumObs": 139.2,
            "accumNorm": 151.1,
            "thresholdP20": 118.9,
            "thresholdP10": 87.1
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 2.3,
            "accumObs": 141.5,
            "accumNorm": 153.6,
            "thresholdP20": 123.1,
            "thresholdP10": 88.2
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1.9,
            "accumObs": 143.4,
            "accumNorm": 156.7,
            "thresholdP20": 125.3,
            "thresholdP10": 91
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 2.4,
            "accumObs": 145.8,
            "accumNorm": 160.2,
            "thresholdP20": 129,
            "thresholdP10": 92.2
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 4.3,
            "accumObs": 150.1,
            "accumNorm": 160.1,
            "thresholdP20": 135.4,
            "thresholdP10": 93.1
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.1,
            "accumObs": 152.2,
            "accumNorm": 162.4,
            "thresholdP20": 139.5,
            "thresholdP10": 94.9
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.1,
            "accumObs": 156.3,
            "accumNorm": 167.9,
            "thresholdP20": 140,
            "thresholdP10": 95.6
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1.3,
            "accumObs": 157.6,
            "accumNorm": 170.8,
            "thresholdP20": 141,
            "thresholdP10": 95.7
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0.2,
            "accumObs": 157.8,
            "accumNorm": 175,
            "thresholdP20": 140.3,
            "thresholdP10": 96
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0.3,
            "accumObs": 158.1,
            "accumNorm": 174.7,
            "thresholdP20": 138.7,
            "thresholdP10": 97
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 3.5,
            "accumObs": 161.6,
            "accumNorm": 177.1,
            "thresholdP20": 142,
            "thresholdP10": 101.9
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 1.3,
            "accumObs": 162.9,
            "accumNorm": 181.9,
            "thresholdP20": 141.8,
            "thresholdP10": 103
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.4,
            "accumObs": 163.3,
            "accumNorm": 185.4,
            "thresholdP20": 144.9,
            "thresholdP10": 104.7
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.2,
            "accumObs": 163.5,
            "accumNorm": 187.3,
            "thresholdP20": 149.4,
            "thresholdP10": 107
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 163.5,
            "accumNorm": 188.1,
            "thresholdP20": 156.6,
            "thresholdP10": 111.3
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.6,
            "accumObs": 165.1,
            "accumNorm": 193.1,
            "thresholdP20": 162.1,
            "thresholdP10": 113.4
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 2.8,
            "accumObs": 167.9,
            "accumNorm": 195.7,
            "thresholdP20": 164.6,
            "thresholdP10": 119.1
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.7,
            "accumObs": 173.6,
            "accumNorm": 200,
            "thresholdP20": 167.8,
            "thresholdP10": 118.7
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 3.4,
            "accumObs": 177,
            "accumNorm": 206.4,
            "thresholdP20": 170.3,
            "thresholdP10": 119.4
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 177,
            "accumNorm": 207.6,
            "thresholdP20": 168.1,
            "thresholdP10": 119.7
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0.3,
            "accumObs": 177.3,
            "accumNorm": 209.3,
            "thresholdP20": 176.7,
            "thresholdP10": 119.7
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0.1,
            "accumObs": 177.4,
            "accumNorm": 212.1,
            "thresholdP20": 176.9,
            "thresholdP10": 119.7
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0.5,
            "accumObs": 177.9,
            "accumNorm": 213.8,
            "thresholdP20": 180,
            "thresholdP10": 120.6
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 1.5,
            "accumObs": 179.4,
            "accumNorm": 220.5,
            "thresholdP20": 185,
            "thresholdP10": 121.9
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 1.1,
            "accumObs": 180.5,
            "accumNorm": 220.9,
            "thresholdP20": 189.6,
            "thresholdP10": 122.8
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.6,
            "accumObs": 181.1,
            "accumNorm": 223.7,
            "thresholdP20": 190.6,
            "thresholdP10": 124.9
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 1.5,
            "accumObs": 182.6,
            "accumNorm": 224.1,
            "thresholdP20": 195,
            "thresholdP10": 128.9
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 2.4,
            "accumObs": 185,
            "accumNorm": 225.1,
            "thresholdP20": 198.7,
            "thresholdP10": 131.3
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 1.7,
            "accumObs": 186.7,
            "accumNorm": 228.8,
            "thresholdP20": 202.9,
            "thresholdP10": 137.3
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 2.6,
            "accumObs": 189.3,
            "accumNorm": 228.1,
            "thresholdP20": 208.2,
            "thresholdP10": 153.9
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 1.9,
            "accumObs": 191.2,
            "accumNorm": 229.9,
            "thresholdP20": 209.4,
            "thresholdP10": 153.6
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.8,
            "accumObs": 192,
            "accumNorm": 233.2,
            "thresholdP20": 209.8,
            "thresholdP10": 156.9
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0.9,
            "accumObs": 192.9,
            "accumNorm": 240,
            "thresholdP20": 213.1,
            "thresholdP10": 158.7
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 1.1,
            "accumObs": 194,
            "accumNorm": 252.6,
            "thresholdP20": 210.8,
            "thresholdP10": 162.6
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 2.7,
            "accumObs": 196.7,
            "accumNorm": 254.2,
            "thresholdP20": 214.3,
            "thresholdP10": 171.8
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.3,
            "accumObs": 197,
            "accumNorm": 254.6,
            "thresholdP20": 223,
            "thresholdP10": 174.9
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.8,
            "accumObs": 197.8,
            "accumNorm": 256.9,
            "thresholdP20": 216.3,
            "thresholdP10": 178.3
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 6.1,
            "accumObs": 203.9,
            "accumNorm": 262,
            "thresholdP20": 217.6,
            "thresholdP10": 164.5
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 5.2,
            "accumObs": 209.1,
            "accumNorm": 270.2,
            "thresholdP20": 218.9,
            "thresholdP10": 172.6
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 5,
            "accumObs": 214.1,
            "accumNorm": 275,
            "thresholdP20": 220.2,
            "thresholdP10": 174
          }
        ]
      }
    }
  },
  "coasa": {
    "info": {
      "id": "coasa",
      "distrito": "COASA",
      "departamento": "PUNO",
      "provincia": "CARABAYA",
      "ubigeo": "210000",
      "lat": -13.9989,
      "lon": -70.0211,
      "altitud_msnm": 3775,
      "svgX": 472.2,
      "svgY": 249.1
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "coasa",
          "distrito": "COASA",
          "departamento": "PUNO",
          "provincia": "CARABAYA",
          "lat": -13.9989,
          "lon": -70.0211,
          "altitud_msnm": 3775
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 171.9,
        "normalClimatologicaMm": 213.2,
        "anomaliaPorcentual": -19.4,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 30 días se registró una lluvia escasa (-19.4% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 167.24,
          "limiteEscasoP20": 189.64,
          "limiteLigBajoP40": 208.36,
          "normalMedianaP50": 213.2,
          "limiteAbundanteP60": 217.64,
          "limiteExcesivoP80": 242.92
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 8.1,
            "accumObs": 8.1,
            "accumNorm": 169.3,
            "thresholdP20": 133.3,
            "thresholdP10": 112.5
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 2.5,
            "accumObs": 10.6,
            "accumNorm": 173.6,
            "thresholdP20": 136.3,
            "thresholdP10": 117.8
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.2,
            "accumObs": 10.8,
            "accumNorm": 175,
            "thresholdP20": 136,
            "thresholdP10": 121.3
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 174.9,
            "thresholdP20": 139.5,
            "thresholdP10": 122.6
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 179.9,
            "thresholdP20": 142.8,
            "thresholdP10": 131.5
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.2,
            "accumObs": 12,
            "accumNorm": 179.5,
            "thresholdP20": 145.8,
            "thresholdP10": 134.7
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 5.1,
            "accumObs": 17.1,
            "accumNorm": 182.5,
            "thresholdP20": 147.6,
            "thresholdP10": 130.9
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 8.8,
            "accumObs": 25.9,
            "accumNorm": 189.7,
            "thresholdP20": 145.8,
            "thresholdP10": 127.2
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 7.6,
            "accumObs": 33.5,
            "accumNorm": 192.5,
            "thresholdP20": 154.8,
            "thresholdP10": 131
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 5.3,
            "accumObs": 38.8,
            "accumNorm": 195.8,
            "thresholdP20": 156.8,
            "thresholdP10": 140.5
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 4.9,
            "accumObs": 43.7,
            "accumNorm": 199.2,
            "thresholdP20": 153.3,
            "thresholdP10": 144.1
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 4.7,
            "accumObs": 48.4,
            "accumNorm": 199.7,
            "thresholdP20": 149.8,
            "thresholdP10": 144.4
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 6,
            "accumObs": 54.4,
            "accumNorm": 200.7,
            "thresholdP20": 155.3,
            "thresholdP10": 145.1
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 16.3,
            "accumObs": 70.7,
            "accumNorm": 208.6,
            "thresholdP20": 154.5,
            "thresholdP10": 143.4
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 5,
            "accumObs": 75.7,
            "accumNorm": 205.4,
            "thresholdP20": 155.6,
            "thresholdP10": 145.7
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 5.3,
            "accumObs": 81,
            "accumNorm": 207.4,
            "thresholdP20": 155.8,
            "thresholdP10": 145.2
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 3.1,
            "accumObs": 84.1,
            "accumNorm": 204.8,
            "thresholdP20": 158.6,
            "thresholdP10": 144.8
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 7.9,
            "accumObs": 92,
            "accumNorm": 201.4,
            "thresholdP20": 161.1,
            "thresholdP10": 146.9
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 7.7,
            "accumObs": 99.7,
            "accumNorm": 197.5,
            "thresholdP20": 161.6,
            "thresholdP10": 152.7
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 13.1,
            "accumObs": 112.8,
            "accumNorm": 200.9,
            "thresholdP20": 165.3,
            "thresholdP10": 158.7
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 8.8,
            "accumObs": 121.6,
            "accumNorm": 201.6,
            "thresholdP20": 172.3,
            "thresholdP10": 162.5
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 1.4,
            "accumObs": 123,
            "accumNorm": 205,
            "thresholdP20": 176.8,
            "thresholdP10": 162.6
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 1.3,
            "accumObs": 124.3,
            "accumNorm": 216.6,
            "thresholdP20": 177.4,
            "thresholdP10": 157.2
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 6.7,
            "accumObs": 131,
            "accumNorm": 207.5,
            "thresholdP20": 178.3,
            "thresholdP10": 159.6
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 11.3,
            "accumObs": 142.3,
            "accumNorm": 201.9,
            "thresholdP20": 176.9,
            "thresholdP10": 166.4
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 3,
            "accumObs": 145.3,
            "accumNorm": 205.4,
            "thresholdP20": 181.9,
            "thresholdP10": 166.9
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 2.7,
            "accumObs": 148,
            "accumNorm": 207.7,
            "thresholdP20": 182.3,
            "thresholdP10": 165.8
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 9.5,
            "accumObs": 157.5,
            "accumNorm": 208.9,
            "thresholdP20": 185.6,
            "thresholdP10": 161.9
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 6.8,
            "accumObs": 164.3,
            "accumNorm": 210,
            "thresholdP20": 187.4,
            "thresholdP10": 167.2
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.6,
            "accumObs": 171.9,
            "accumNorm": 213.2,
            "thresholdP20": 189.6,
            "thresholdP10": 167.2
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "coasa",
          "distrito": "COASA",
          "departamento": "PUNO",
          "provincia": "CARABAYA",
          "lat": -13.9989,
          "lon": -70.0211,
          "altitud_msnm": 3775
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 345.7,
        "normalClimatologicaMm": 380.05,
        "anomaliaPorcentual": -9,
        "clasificacion": {
          "codigo": "LIGERAMENTE_BAJA",
          "etiquetaAmigable": "Lluvia Ligeramente Baja",
          "colorHex": "#d97706",
          "bgHex": "#fef3c7",
          "borderHex": "#fcd34d",
          "nivelAlerta": 0,
          "diagnostico": "En los últimos 60 días la lluvia fue ligeramente inferior a lo esperado, dentro de oscilaciones manejables.",
          "recomendacionAccion": "Seguimiento preventivo regular; la lluvia está algo por debajo de lo habitual."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 307.1,
          "limiteEscasoP20": 339.26,
          "limiteLigBajoP40": 360.4,
          "normalMedianaP50": 380.05,
          "limiteAbundanteP60": 399.52,
          "limiteExcesivoP80": 424.52
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 8.5,
            "accumObs": 8.5,
            "accumNorm": 194.9,
            "thresholdP20": 168.2,
            "thresholdP10": 145.1
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 10.9,
            "accumObs": 19.4,
            "accumNorm": 199.6,
            "thresholdP20": 166.8,
            "thresholdP10": 149.3
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 1,
            "accumObs": 20.4,
            "accumNorm": 201.1,
            "thresholdP20": 177.1,
            "thresholdP10": 151.4
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0.6,
            "accumObs": 21,
            "accumNorm": 200.5,
            "thresholdP20": 174.9,
            "thresholdP10": 153.4
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 2.8,
            "accumObs": 23.8,
            "accumNorm": 202,
            "thresholdP20": 174.1,
            "thresholdP10": 152.4
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 1.8,
            "accumObs": 25.6,
            "accumNorm": 203.9,
            "thresholdP20": 175.8,
            "thresholdP10": 156.6
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 2.9,
            "accumObs": 28.5,
            "accumNorm": 205.9,
            "thresholdP20": 177.9,
            "thresholdP10": 150.8
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 4.5,
            "accumObs": 33,
            "accumNorm": 207.7,
            "thresholdP20": 181.4,
            "thresholdP10": 145.6
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 3,
            "accumObs": 36,
            "accumNorm": 207.6,
            "thresholdP20": 183.6,
            "thresholdP10": 142.7
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 13.6,
            "accumObs": 49.6,
            "accumNorm": 209.2,
            "thresholdP20": 184,
            "thresholdP10": 141.4
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 8.8,
            "accumObs": 58.4,
            "accumNorm": 212.3,
            "thresholdP20": 189.1,
            "thresholdP10": 142.6
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.1,
            "accumObs": 59.5,
            "accumNorm": 215.8,
            "thresholdP20": 192.9,
            "thresholdP10": 149
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 4.3,
            "accumObs": 63.8,
            "accumNorm": 217,
            "thresholdP20": 195.8,
            "thresholdP10": 154.4
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 9.4,
            "accumObs": 73.2,
            "accumNorm": 220.1,
            "thresholdP20": 188.7,
            "thresholdP10": 160.3
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 11.2,
            "accumObs": 84.4,
            "accumNorm": 224.1,
            "thresholdP20": 189.9,
            "thresholdP10": 167.4
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.4,
            "accumObs": 88.8,
            "accumNorm": 226.3,
            "thresholdP20": 188,
            "thresholdP10": 169.9
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 7.3,
            "accumObs": 96.1,
            "accumNorm": 230.4,
            "thresholdP20": 190.1,
            "thresholdP10": 171
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 8.2,
            "accumObs": 104.3,
            "accumNorm": 233.4,
            "thresholdP20": 197.1,
            "thresholdP10": 168.1
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 9.1,
            "accumObs": 113.4,
            "accumNorm": 240.6,
            "thresholdP20": 197,
            "thresholdP10": 170.7
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 6,
            "accumObs": 119.4,
            "accumNorm": 243.2,
            "thresholdP20": 200.7,
            "thresholdP10": 173
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 7.1,
            "accumObs": 126.5,
            "accumNorm": 244.5,
            "thresholdP20": 201.4,
            "thresholdP10": 177.5
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 9.1,
            "accumObs": 135.6,
            "accumNorm": 245.1,
            "thresholdP20": 200.2,
            "thresholdP10": 177.3
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 3.3,
            "accumObs": 138.9,
            "accumNorm": 247.9,
            "thresholdP20": 205.5,
            "thresholdP10": 186.9
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 4.6,
            "accumObs": 143.5,
            "accumNorm": 249.8,
            "thresholdP20": 209.1,
            "thresholdP10": 187.1
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 5.7,
            "accumObs": 149.2,
            "accumNorm": 256.7,
            "thresholdP20": 213.5,
            "thresholdP10": 189.3
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.7,
            "accumObs": 151.9,
            "accumNorm": 261.8,
            "thresholdP20": 219.5,
            "thresholdP10": 190.8
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.9,
            "accumObs": 156.8,
            "accumNorm": 261.2,
            "thresholdP20": 209.6,
            "thresholdP10": 191.1
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 9.9,
            "accumObs": 166.7,
            "accumNorm": 266.8,
            "thresholdP20": 209,
            "thresholdP10": 184.8
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 2.4,
            "accumObs": 169.1,
            "accumNorm": 269.6,
            "thresholdP20": 217.4,
            "thresholdP10": 189
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 4.7,
            "accumObs": 173.8,
            "accumNorm": 272.9,
            "thresholdP20": 224.3,
            "thresholdP10": 190.2
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 8.1,
            "accumObs": 181.9,
            "accumNorm": 271.1,
            "thresholdP20": 232.2,
            "thresholdP10": 192.7
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 2.5,
            "accumObs": 184.4,
            "accumNorm": 280.8,
            "thresholdP20": 237.2,
            "thresholdP10": 199
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.2,
            "accumObs": 184.6,
            "accumNorm": 286.2,
            "thresholdP20": 241,
            "thresholdP10": 203.9
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 184.6,
            "accumNorm": 290.6,
            "thresholdP20": 245,
            "thresholdP10": 211.3
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 184.6,
            "accumNorm": 294.7,
            "thresholdP20": 250.3,
            "thresholdP10": 218.1
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.2,
            "accumObs": 185.8,
            "accumNorm": 300.4,
            "thresholdP20": 257.3,
            "thresholdP10": 221.2
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 5.1,
            "accumObs": 190.9,
            "accumNorm": 304.9,
            "thresholdP20": 261.8,
            "thresholdP10": 221.2
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 8.8,
            "accumObs": 199.7,
            "accumNorm": 310.8,
            "thresholdP20": 273.9,
            "thresholdP10": 215.9
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 7.6,
            "accumObs": 207.3,
            "accumNorm": 310.8,
            "thresholdP20": 275.6,
            "thresholdP10": 214.2
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 5.3,
            "accumObs": 212.6,
            "accumNorm": 315.9,
            "thresholdP20": 280.7,
            "thresholdP10": 213.2
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 4.9,
            "accumObs": 217.5,
            "accumNorm": 322.8,
            "thresholdP20": 281.9,
            "thresholdP10": 211.6
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 4.7,
            "accumObs": 222.2,
            "accumNorm": 320.2,
            "thresholdP20": 276.5,
            "thresholdP10": 217
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 6,
            "accumObs": 228.2,
            "accumNorm": 326.4,
            "thresholdP20": 283.8,
            "thresholdP10": 216.6
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 16.3,
            "accumObs": 244.5,
            "accumNorm": 335.9,
            "thresholdP20": 289.4,
            "thresholdP10": 221
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 5,
            "accumObs": 249.5,
            "accumNorm": 332.7,
            "thresholdP20": 288.8,
            "thresholdP10": 227.9
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 5.3,
            "accumObs": 254.8,
            "accumNorm": 341,
            "thresholdP20": 288.2,
            "thresholdP10": 233.5
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 3.1,
            "accumObs": 257.9,
            "accumNorm": 342.8,
            "thresholdP20": 290.6,
            "thresholdP10": 235.9
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 7.9,
            "accumObs": 265.8,
            "accumNorm": 339.8,
            "thresholdP20": 295.5,
            "thresholdP10": 235.6
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 7.7,
            "accumObs": 273.5,
            "accumNorm": 340.4,
            "thresholdP20": 300.5,
            "thresholdP10": 237
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 13.1,
            "accumObs": 286.6,
            "accumNorm": 344.1,
            "thresholdP20": 306,
            "thresholdP10": 250.8
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 8.8,
            "accumObs": 295.4,
            "accumNorm": 348.1,
            "thresholdP20": 311.5,
            "thresholdP10": 258.1
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 1.4,
            "accumObs": 296.8,
            "accumNorm": 351.9,
            "thresholdP20": 314.8,
            "thresholdP10": 267.5
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 1.3,
            "accumObs": 298.1,
            "accumNorm": 358,
            "thresholdP20": 317.4,
            "thresholdP10": 270.1
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 6.7,
            "accumObs": 304.8,
            "accumNorm": 360.7,
            "thresholdP20": 321,
            "thresholdP10": 276.4
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 11.3,
            "accumObs": 316.1,
            "accumNorm": 368.5,
            "thresholdP20": 321,
            "thresholdP10": 282.6
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 3,
            "accumObs": 319.1,
            "accumNorm": 375,
            "thresholdP20": 325.4,
            "thresholdP10": 285.2
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 2.7,
            "accumObs": 321.8,
            "accumNorm": 376.3,
            "thresholdP20": 330.9,
            "thresholdP10": 284.6
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 9.5,
            "accumObs": 331.3,
            "accumNorm": 377.9,
            "thresholdP20": 334.5,
            "thresholdP10": 287.7
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 6.8,
            "accumObs": 338.1,
            "accumNorm": 378.5,
            "thresholdP20": 333,
            "thresholdP10": 301.6
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.6,
            "accumObs": 345.7,
            "accumNorm": 380.1,
            "thresholdP20": 339.3,
            "thresholdP10": 307.1
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "coasa",
          "distrito": "COASA",
          "departamento": "PUNO",
          "provincia": "CARABAYA",
          "lat": -13.9989,
          "lon": -70.0211,
          "altitud_msnm": 3775
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 479.3,
        "normalClimatologicaMm": 481.95,
        "anomaliaPorcentual": -0.5,
        "clasificacion": {
          "codigo": "NORMAL",
          "etiquetaAmigable": "Lluvia Normal",
          "colorHex": "#475569",
          "bgHex": "#f1f5f9",
          "borderHex": "#cbd5e1",
          "nivelAlerta": 0,
          "diagnostico": "En los últimos 90 días la lluvia acumulada (479.3 mm) se comportó en equilibrio con la historia climatológica.",
          "recomendacionAccion": "Operación regular: las lluvias se encuentran en el equilibrio histórico."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 379.26,
          "limiteEscasoP20": 448,
          "limiteLigBajoP40": 469.76,
          "normalMedianaP50": 481.95,
          "limiteAbundanteP60": 510.36,
          "limiteExcesivoP80": 545.6
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0.7,
            "accumObs": 0.7,
            "accumNorm": 333.2,
            "thresholdP20": 302.9,
            "thresholdP10": 258.5
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0.2,
            "accumObs": 0.9,
            "accumNorm": 335.9,
            "thresholdP20": 295,
            "thresholdP10": 256.2
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 334.2,
            "thresholdP20": 290.9,
            "thresholdP10": 256.5
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0.3,
            "accumObs": 1.2,
            "accumNorm": 334.7,
            "thresholdP20": 281,
            "thresholdP10": 256.8
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 3.8,
            "accumObs": 5,
            "accumNorm": 332.9,
            "thresholdP20": 277.1,
            "thresholdP10": 256.6
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 1.7,
            "accumObs": 6.7,
            "accumNorm": 324.3,
            "thresholdP20": 274.3,
            "thresholdP10": 255.2
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 3.3,
            "accumObs": 10,
            "accumNorm": 321.2,
            "thresholdP20": 262.8,
            "thresholdP10": 247.9
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 9.1,
            "accumObs": 19.1,
            "accumNorm": 324.2,
            "thresholdP20": 262.8,
            "thresholdP10": 244.7
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 11.3,
            "accumObs": 30.4,
            "accumNorm": 324.5,
            "thresholdP20": 261.7,
            "thresholdP10": 245.7
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 5.1,
            "accumObs": 35.5,
            "accumNorm": 323.1,
            "thresholdP20": 264.6,
            "thresholdP10": 245.7
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0.3,
            "accumObs": 35.8,
            "accumNorm": 318.7,
            "thresholdP20": 265.9,
            "thresholdP10": 243.4
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 2.4,
            "accumObs": 38.2,
            "accumNorm": 317.2,
            "thresholdP20": 272.8,
            "thresholdP10": 239.9
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 5.7,
            "accumObs": 43.9,
            "accumNorm": 307.8,
            "thresholdP20": 274.4,
            "thresholdP10": 238.1
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0.2,
            "accumObs": 44.1,
            "accumNorm": 303.4,
            "thresholdP20": 267.8,
            "thresholdP10": 236.1
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 44.1,
            "accumNorm": 305.3,
            "thresholdP20": 274,
            "thresholdP10": 231.5
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 1.2,
            "accumObs": 45.3,
            "accumNorm": 303.5,
            "thresholdP20": 274.9,
            "thresholdP10": 225.8
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 3.7,
            "accumObs": 49,
            "accumNorm": 303.3,
            "thresholdP20": 266.8,
            "thresholdP10": 223.3
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 11.8,
            "accumObs": 60.8,
            "accumNorm": 301.8,
            "thresholdP20": 263.3,
            "thresholdP10": 224.1
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 2.3,
            "accumObs": 63.1,
            "accumNorm": 303.3,
            "thresholdP20": 254.9,
            "thresholdP10": 224.4
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 1.7,
            "accumObs": 64.8,
            "accumNorm": 301.8,
            "thresholdP20": 253.4,
            "thresholdP10": 224
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 1.4,
            "accumObs": 66.2,
            "accumNorm": 299.1,
            "thresholdP20": 252.3,
            "thresholdP10": 222.8
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 5.9,
            "accumObs": 72.1,
            "accumNorm": 299.5,
            "thresholdP20": 254.3,
            "thresholdP10": 218
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0.8,
            "accumObs": 72.9,
            "accumNorm": 297.7,
            "thresholdP20": 254.8,
            "thresholdP10": 218
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 6.3,
            "accumObs": 79.2,
            "accumNorm": 299,
            "thresholdP20": 254.2,
            "thresholdP10": 220.8
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 20.5,
            "accumObs": 99.7,
            "accumNorm": 302.4,
            "thresholdP20": 254.1,
            "thresholdP10": 231.9
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 18.6,
            "accumObs": 118.3,
            "accumNorm": 302.7,
            "thresholdP20": 255.8,
            "thresholdP10": 236.2
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 1.7,
            "accumObs": 120,
            "accumNorm": 297.2,
            "thresholdP20": 252.5,
            "thresholdP10": 238.3
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 4.5,
            "accumObs": 124.5,
            "accumNorm": 296.6,
            "thresholdP20": 256,
            "thresholdP10": 238
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 1.3,
            "accumObs": 125.8,
            "accumNorm": 303.1,
            "thresholdP20": 248.1,
            "thresholdP10": 229.9
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 7.8,
            "accumObs": 133.6,
            "accumNorm": 300.6,
            "thresholdP20": 246.6,
            "thresholdP10": 225.4
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 8.5,
            "accumObs": 142.1,
            "accumNorm": 305.1,
            "thresholdP20": 246.8,
            "thresholdP10": 220.2
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 10.9,
            "accumObs": 153,
            "accumNorm": 309.4,
            "thresholdP20": 249.8,
            "thresholdP10": 218.3
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 1,
            "accumObs": 154,
            "accumNorm": 307.7,
            "thresholdP20": 250.5,
            "thresholdP10": 217.2
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0.6,
            "accumObs": 154.6,
            "accumNorm": 309.2,
            "thresholdP20": 252.9,
            "thresholdP10": 213.1
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 2.8,
            "accumObs": 157.4,
            "accumNorm": 309.1,
            "thresholdP20": 252.7,
            "thresholdP10": 212.5
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 1.8,
            "accumObs": 159.2,
            "accumNorm": 307.5,
            "thresholdP20": 248.9,
            "thresholdP10": 210.5
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 2.9,
            "accumObs": 162.1,
            "accumNorm": 309.3,
            "thresholdP20": 254.6,
            "thresholdP10": 209.7
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 4.5,
            "accumObs": 166.6,
            "accumNorm": 309.3,
            "thresholdP20": 255.2,
            "thresholdP10": 214.6
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 3,
            "accumObs": 169.6,
            "accumNorm": 310.6,
            "thresholdP20": 256.1,
            "thresholdP10": 222.7
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 13.6,
            "accumObs": 183.2,
            "accumNorm": 313.6,
            "thresholdP20": 249,
            "thresholdP10": 225.5
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 8.8,
            "accumObs": 192,
            "accumNorm": 316.3,
            "thresholdP20": 246.3,
            "thresholdP10": 227
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.1,
            "accumObs": 193.1,
            "accumNorm": 321.5,
            "thresholdP20": 253,
            "thresholdP10": 226.1
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 4.3,
            "accumObs": 197.4,
            "accumNorm": 319.7,
            "thresholdP20": 259.5,
            "thresholdP10": 229.9
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 9.4,
            "accumObs": 206.8,
            "accumNorm": 317.8,
            "thresholdP20": 263.6,
            "thresholdP10": 230
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 11.2,
            "accumObs": 218,
            "accumNorm": 321,
            "thresholdP20": 263.4,
            "thresholdP10": 229.7
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.4,
            "accumObs": 222.4,
            "accumNorm": 318.9,
            "thresholdP20": 265.3,
            "thresholdP10": 229.3
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 7.3,
            "accumObs": 229.7,
            "accumNorm": 321.8,
            "thresholdP20": 261.6,
            "thresholdP10": 226.1
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 8.2,
            "accumObs": 237.9,
            "accumNorm": 319.3,
            "thresholdP20": 269.2,
            "thresholdP10": 228.8
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 9.1,
            "accumObs": 247,
            "accumNorm": 324,
            "thresholdP20": 269.9,
            "thresholdP10": 226.5
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 6,
            "accumObs": 253,
            "accumNorm": 325.3,
            "thresholdP20": 271.9,
            "thresholdP10": 225.2
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 7.1,
            "accumObs": 260.1,
            "accumNorm": 329.8,
            "thresholdP20": 273.5,
            "thresholdP10": 228.3
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 9.1,
            "accumObs": 269.2,
            "accumNorm": 334.8,
            "thresholdP20": 279.3,
            "thresholdP10": 230.4
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 3.3,
            "accumObs": 272.5,
            "accumNorm": 339.5,
            "thresholdP20": 281.7,
            "thresholdP10": 236.6
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 4.6,
            "accumObs": 277.1,
            "accumNorm": 347.4,
            "thresholdP20": 287.8,
            "thresholdP10": 241.2
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 5.7,
            "accumObs": 282.8,
            "accumNorm": 347.1,
            "thresholdP20": 288.7,
            "thresholdP10": 244.8
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.7,
            "accumObs": 285.5,
            "accumNorm": 349.9,
            "thresholdP20": 290.9,
            "thresholdP10": 249.7
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.9,
            "accumObs": 290.4,
            "accumNorm": 353.7,
            "thresholdP20": 294.1,
            "thresholdP10": 250.4
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 9.9,
            "accumObs": 300.3,
            "accumNorm": 357.1,
            "thresholdP20": 298.1,
            "thresholdP10": 250.9
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 2.4,
            "accumObs": 302.7,
            "accumNorm": 356.1,
            "thresholdP20": 309.7,
            "thresholdP10": 255
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 4.7,
            "accumObs": 307.4,
            "accumNorm": 362,
            "thresholdP20": 307.6,
            "thresholdP10": 255.7
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 8.1,
            "accumObs": 315.5,
            "accumNorm": 366.4,
            "thresholdP20": 323.1,
            "thresholdP10": 256.3
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 2.5,
            "accumObs": 318,
            "accumNorm": 372.2,
            "thresholdP20": 322.4,
            "thresholdP10": 255.6
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.2,
            "accumObs": 318.2,
            "accumNorm": 377.8,
            "thresholdP20": 323.7,
            "thresholdP10": 259.7
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 318.2,
            "accumNorm": 379.9,
            "thresholdP20": 325.1,
            "thresholdP10": 268.9
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 318.2,
            "accumNorm": 383.4,
            "thresholdP20": 335.3,
            "thresholdP10": 274.9
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.2,
            "accumObs": 319.4,
            "accumNorm": 387.4,
            "thresholdP20": 341.4,
            "thresholdP10": 281.7
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 5.1,
            "accumObs": 324.5,
            "accumNorm": 389.6,
            "thresholdP20": 347.9,
            "thresholdP10": 279.9
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 8.8,
            "accumObs": 333.3,
            "accumNorm": 402.3,
            "thresholdP20": 354.1,
            "thresholdP10": 281.9
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 7.6,
            "accumObs": 340.9,
            "accumNorm": 404.3,
            "thresholdP20": 357.6,
            "thresholdP10": 281.9
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 5.3,
            "accumObs": 346.2,
            "accumNorm": 410.3,
            "thresholdP20": 353.2,
            "thresholdP10": 280.8
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 4.9,
            "accumObs": 351.1,
            "accumNorm": 416.4,
            "thresholdP20": 357.9,
            "thresholdP10": 280.8
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 4.7,
            "accumObs": 355.8,
            "accumNorm": 418.9,
            "thresholdP20": 372.1,
            "thresholdP10": 281.7
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 6,
            "accumObs": 361.8,
            "accumNorm": 423.8,
            "thresholdP20": 377.8,
            "thresholdP10": 285
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 16.3,
            "accumObs": 378.1,
            "accumNorm": 427.5,
            "thresholdP20": 378.6,
            "thresholdP10": 293.8
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 5,
            "accumObs": 383.1,
            "accumNorm": 427,
            "thresholdP20": 384.2,
            "thresholdP10": 304.9
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 5.3,
            "accumObs": 388.4,
            "accumNorm": 437.3,
            "thresholdP20": 386.5,
            "thresholdP10": 311.8
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 3.1,
            "accumObs": 391.5,
            "accumNorm": 440.2,
            "thresholdP20": 385.2,
            "thresholdP10": 309.5
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 7.9,
            "accumObs": 399.4,
            "accumNorm": 443.8,
            "thresholdP20": 390.5,
            "thresholdP10": 314.4
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 7.7,
            "accumObs": 407.1,
            "accumNorm": 446.7,
            "thresholdP20": 396.8,
            "thresholdP10": 325.1
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 13.1,
            "accumObs": 420.2,
            "accumNorm": 448.8,
            "thresholdP20": 398.8,
            "thresholdP10": 332.5
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 8.8,
            "accumObs": 429,
            "accumNorm": 453.3,
            "thresholdP20": 401.7,
            "thresholdP10": 338
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 1.4,
            "accumObs": 430.4,
            "accumNorm": 457,
            "thresholdP20": 406.2,
            "thresholdP10": 344.2
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 1.3,
            "accumObs": 431.7,
            "accumNorm": 467.8,
            "thresholdP20": 408.8,
            "thresholdP10": 347.8
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 6.7,
            "accumObs": 438.4,
            "accumNorm": 470.8,
            "thresholdP20": 413.5,
            "thresholdP10": 353.3
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 11.3,
            "accumObs": 449.7,
            "accumNorm": 476.2,
            "thresholdP20": 420.8,
            "thresholdP10": 360.7
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 3,
            "accumObs": 452.7,
            "accumNorm": 476.3,
            "thresholdP20": 430.6,
            "thresholdP10": 371.4
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 2.7,
            "accumObs": 455.4,
            "accumNorm": 479.3,
            "thresholdP20": 437.5,
            "thresholdP10": 383.9
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 9.5,
            "accumObs": 464.9,
            "accumNorm": 483,
            "thresholdP20": 440.2,
            "thresholdP10": 369.1
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 6.8,
            "accumObs": 471.7,
            "accumNorm": 484.2,
            "thresholdP20": 443.8,
            "thresholdP10": 376.8
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 7.6,
            "accumObs": 479.3,
            "accumNorm": 482,
            "thresholdP20": 448,
            "thresholdP10": 379.3
          }
        ]
      }
    }
  },
  "sandia": {
    "info": {
      "id": "sandia",
      "distrito": "SANDIA",
      "departamento": "PUNO",
      "provincia": "SANDIA",
      "ubigeo": "210000",
      "lat": -14.3333,
      "lon": -69.4333,
      "altitud_msnm": 2178,
      "svgX": 537,
      "svgY": 276.9
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "sandia",
          "distrito": "SANDIA",
          "departamento": "PUNO",
          "provincia": "SANDIA",
          "lat": -14.3333,
          "lon": -69.4333,
          "altitud_msnm": 2178
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 114.3,
        "normalClimatologicaMm": 202.15,
        "anomaliaPorcentual": -43.5,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 114.3 mm frente a una normal de 202.15 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 149.02,
          "limiteEscasoP20": 170.34,
          "limiteLigBajoP40": 194.28,
          "normalMedianaP50": 202.15,
          "limiteAbundanteP60": 214.6,
          "limiteExcesivoP80": 251.38
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 5.7,
            "accumObs": 5.7,
            "accumNorm": 151.7,
            "thresholdP20": 118.7,
            "thresholdP10": 107
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 5,
            "accumObs": 10.7,
            "accumNorm": 152.6,
            "thresholdP20": 119.2,
            "thresholdP10": 112.8
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.1,
            "accumObs": 10.8,
            "accumNorm": 157.4,
            "thresholdP20": 120.8,
            "thresholdP10": 105.7
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 158.9,
            "thresholdP20": 126.3,
            "thresholdP10": 100.3
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 10.8,
            "accumNorm": 164.2,
            "thresholdP20": 132,
            "thresholdP10": 107.9
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.5,
            "accumObs": 11.3,
            "accumNorm": 163.8,
            "thresholdP20": 133.2,
            "thresholdP10": 109.6
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.4,
            "accumObs": 12.7,
            "accumNorm": 166.7,
            "thresholdP20": 133.3,
            "thresholdP10": 116.6
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.9,
            "accumObs": 18.6,
            "accumNorm": 176.5,
            "thresholdP20": 130.5,
            "thresholdP10": 121.9
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 11,
            "accumObs": 29.6,
            "accumNorm": 182.7,
            "thresholdP20": 128.2,
            "thresholdP10": 125.9
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 3.3,
            "accumObs": 32.9,
            "accumNorm": 195.6,
            "thresholdP20": 135.4,
            "thresholdP10": 126.8
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 1.5,
            "accumObs": 34.4,
            "accumNorm": 196.1,
            "thresholdP20": 138.2,
            "thresholdP10": 124.5
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 2.1,
            "accumObs": 36.5,
            "accumNorm": 194.5,
            "thresholdP20": 142.1,
            "thresholdP10": 122.5
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 3.1,
            "accumObs": 39.6,
            "accumNorm": 184.1,
            "thresholdP20": 141.9,
            "thresholdP10": 118.9
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 8.3,
            "accumObs": 47.9,
            "accumNorm": 187.8,
            "thresholdP20": 138.6,
            "thresholdP10": 116.9
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 2.9,
            "accumObs": 50.8,
            "accumNorm": 190.9,
            "thresholdP20": 141.2,
            "thresholdP10": 115.9
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.1,
            "accumObs": 50.9,
            "accumNorm": 192.5,
            "thresholdP20": 142.1,
            "thresholdP10": 115.7
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 2.3,
            "accumObs": 53.2,
            "accumNorm": 194.9,
            "thresholdP20": 140.8,
            "thresholdP10": 124.4
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 4.2,
            "accumObs": 57.4,
            "accumNorm": 187.7,
            "thresholdP20": 143.6,
            "thresholdP10": 135.9
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 4.4,
            "accumObs": 61.8,
            "accumNorm": 186.2,
            "thresholdP20": 152.8,
            "thresholdP10": 133.8
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 6.8,
            "accumObs": 68.6,
            "accumNorm": 188.6,
            "thresholdP20": 159.5,
            "thresholdP10": 133.8
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 4.8,
            "accumObs": 73.4,
            "accumNorm": 187.7,
            "thresholdP20": 162,
            "thresholdP10": 136.5
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.3,
            "accumObs": 73.7,
            "accumNorm": 186.4,
            "thresholdP20": 162.6,
            "thresholdP10": 141.1
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 1.7,
            "accumObs": 75.4,
            "accumNorm": 193.5,
            "thresholdP20": 166.2,
            "thresholdP10": 142.4
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 6.4,
            "accumObs": 81.8,
            "accumNorm": 196.2,
            "thresholdP20": 159.6,
            "thresholdP10": 145.8
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 5.8,
            "accumObs": 87.6,
            "accumNorm": 193.1,
            "thresholdP20": 162.4,
            "thresholdP10": 142.3
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.8,
            "accumObs": 88.4,
            "accumNorm": 197.2,
            "thresholdP20": 162.6,
            "thresholdP10": 140.3
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 3.8,
            "accumObs": 92.2,
            "accumNorm": 200.4,
            "thresholdP20": 166.9,
            "thresholdP10": 145.6
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 13.7,
            "accumObs": 105.9,
            "accumNorm": 202.4,
            "thresholdP20": 165.6,
            "thresholdP10": 141.6
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.5,
            "accumObs": 110.4,
            "accumNorm": 198.5,
            "thresholdP20": 170.4,
            "thresholdP10": 147.6
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.9,
            "accumObs": 114.3,
            "accumNorm": 202.2,
            "thresholdP20": 170.3,
            "thresholdP10": 149
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "sandia",
          "distrito": "SANDIA",
          "departamento": "PUNO",
          "provincia": "SANDIA",
          "lat": -14.3333,
          "lon": -69.4333,
          "altitud_msnm": 2178
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 298.3,
        "normalClimatologicaMm": 343.55,
        "anomaliaPorcentual": -13.2,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 60 días se registró una lluvia escasa (-13.2% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 266.64,
          "limiteEscasoP20": 315.6,
          "limiteLigBajoP40": 329.1,
          "normalMedianaP50": 343.55,
          "limiteAbundanteP60": 375.2,
          "limiteExcesivoP80": 422.58
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 10.6,
            "accumObs": 10.6,
            "accumNorm": 274,
            "thresholdP20": 212.6,
            "thresholdP10": 170.5
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 6.3,
            "accumObs": 16.9,
            "accumNorm": 279.1,
            "thresholdP20": 210.6,
            "thresholdP10": 170
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.9,
            "accumObs": 17.8,
            "accumNorm": 276,
            "thresholdP20": 213.7,
            "thresholdP10": 172.2
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 17.8,
            "accumNorm": 274.8,
            "thresholdP20": 214.2,
            "thresholdP10": 172.9
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 2,
            "accumObs": 19.8,
            "accumNorm": 270.7,
            "thresholdP20": 215.8,
            "thresholdP10": 173.1
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.3,
            "accumObs": 20.1,
            "accumNorm": 274,
            "thresholdP20": 214.1,
            "thresholdP10": 171
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 2.4,
            "accumObs": 22.5,
            "accumNorm": 273.8,
            "thresholdP20": 220,
            "thresholdP10": 172
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 9.8,
            "accumObs": 32.3,
            "accumNorm": 274.6,
            "thresholdP20": 217.5,
            "thresholdP10": 170.5
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 2.4,
            "accumObs": 34.7,
            "accumNorm": 272.9,
            "thresholdP20": 210.6,
            "thresholdP10": 170.5
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 6.5,
            "accumObs": 41.2,
            "accumNorm": 271.1,
            "thresholdP20": 208.7,
            "thresholdP10": 173.7
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 6.5,
            "accumObs": 47.7,
            "accumNorm": 271.8,
            "thresholdP20": 208.4,
            "thresholdP10": 175.9
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0,
            "accumObs": 47.7,
            "accumNorm": 272.8,
            "thresholdP20": 207.9,
            "thresholdP10": 175.3
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.7,
            "accumObs": 48.4,
            "accumNorm": 279.6,
            "thresholdP20": 212.9,
            "thresholdP10": 175.5
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 10.1,
            "accumObs": 58.5,
            "accumNorm": 278.4,
            "thresholdP20": 213.6,
            "thresholdP10": 176.7
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 24.2,
            "accumObs": 82.7,
            "accumNorm": 283,
            "thresholdP20": 212.6,
            "thresholdP10": 176
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 9.3,
            "accumObs": 92,
            "accumNorm": 279.1,
            "thresholdP20": 215.4,
            "thresholdP10": 172.5
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.4,
            "accumObs": 98.4,
            "accumNorm": 274.3,
            "thresholdP20": 216.1,
            "thresholdP10": 172.3
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3,
            "accumObs": 101.4,
            "accumNorm": 274.8,
            "thresholdP20": 217.3,
            "thresholdP10": 172.9
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 9.5,
            "accumObs": 110.9,
            "accumNorm": 276,
            "thresholdP20": 213.9,
            "thresholdP10": 174.5
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 5.5,
            "accumObs": 116.4,
            "accumNorm": 274.2,
            "thresholdP20": 208.9,
            "thresholdP10": 178.4
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 9.6,
            "accumObs": 126,
            "accumNorm": 276.5,
            "thresholdP20": 208.3,
            "thresholdP10": 179.7
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 24.4,
            "accumObs": 150.4,
            "accumNorm": 272.6,
            "thresholdP20": 213.6,
            "thresholdP10": 181.4
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 4.1,
            "accumObs": 154.5,
            "accumNorm": 272.9,
            "thresholdP20": 215.8,
            "thresholdP10": 179.3
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 5.6,
            "accumObs": 160.1,
            "accumNorm": 279.6,
            "thresholdP20": 214.3,
            "thresholdP10": 168.8
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 13.1,
            "accumObs": 173.2,
            "accumNorm": 275.4,
            "thresholdP20": 234.1,
            "thresholdP10": 172.4
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.5,
            "accumObs": 175.7,
            "accumNorm": 277.2,
            "thresholdP20": 236.2,
            "thresholdP10": 184.6
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 2.4,
            "accumObs": 178.1,
            "accumNorm": 281.4,
            "thresholdP20": 214.6,
            "thresholdP10": 190.4
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 4.2,
            "accumObs": 182.3,
            "accumNorm": 281.4,
            "thresholdP20": 210,
            "thresholdP10": 172.3
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0.7,
            "accumObs": 183,
            "accumNorm": 278.4,
            "thresholdP20": 224.3,
            "thresholdP10": 185
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 1,
            "accumObs": 184,
            "accumNorm": 286.5,
            "thresholdP20": 230,
            "thresholdP10": 186.3
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 5.7,
            "accumObs": 189.7,
            "accumNorm": 288.6,
            "thresholdP20": 232.1,
            "thresholdP10": 203.2
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 5,
            "accumObs": 194.7,
            "accumNorm": 299.2,
            "thresholdP20": 233,
            "thresholdP10": 208.2
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.1,
            "accumObs": 194.8,
            "accumNorm": 306.4,
            "thresholdP20": 235,
            "thresholdP10": 209.8
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 194.8,
            "accumNorm": 307.2,
            "thresholdP20": 237.8,
            "thresholdP10": 211.6
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 194.8,
            "accumNorm": 309.5,
            "thresholdP20": 240.1,
            "thresholdP10": 221.2
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.5,
            "accumObs": 195.3,
            "accumNorm": 311.6,
            "thresholdP20": 240.6,
            "thresholdP10": 214.7
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.4,
            "accumObs": 196.7,
            "accumNorm": 315.4,
            "thresholdP20": 239.1,
            "thresholdP10": 203.2
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.9,
            "accumObs": 202.6,
            "accumNorm": 317.1,
            "thresholdP20": 243.5,
            "thresholdP10": 206.1
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 11,
            "accumObs": 213.6,
            "accumNorm": 311.1,
            "thresholdP20": 245.3,
            "thresholdP10": 214.3
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 3.3,
            "accumObs": 216.9,
            "accumNorm": 312.2,
            "thresholdP20": 245.6,
            "thresholdP10": 211.7
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 1.5,
            "accumObs": 218.4,
            "accumNorm": 315,
            "thresholdP20": 255.6,
            "thresholdP10": 209.2
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 2.1,
            "accumObs": 220.5,
            "accumNorm": 312.9,
            "thresholdP20": 256.4,
            "thresholdP10": 223.8
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 3.1,
            "accumObs": 223.6,
            "accumNorm": 320.8,
            "thresholdP20": 262.8,
            "thresholdP10": 232.7
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 8.3,
            "accumObs": 231.9,
            "accumNorm": 318.8,
            "thresholdP20": 265.1,
            "thresholdP10": 235.8
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 2.9,
            "accumObs": 234.8,
            "accumNorm": 318.3,
            "thresholdP20": 269.5,
            "thresholdP10": 237.5
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.1,
            "accumObs": 234.9,
            "accumNorm": 315.6,
            "thresholdP20": 265.7,
            "thresholdP10": 244.1
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 2.3,
            "accumObs": 237.2,
            "accumNorm": 319.7,
            "thresholdP20": 270.9,
            "thresholdP10": 249.2
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 4.2,
            "accumObs": 241.4,
            "accumNorm": 320.9,
            "thresholdP20": 271.1,
            "thresholdP10": 256.5
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 4.4,
            "accumObs": 245.8,
            "accumNorm": 330.1,
            "thresholdP20": 274.8,
            "thresholdP10": 258.4
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 6.8,
            "accumObs": 252.6,
            "accumNorm": 333.4,
            "thresholdP20": 279.2,
            "thresholdP10": 255.1
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 4.8,
            "accumObs": 257.4,
            "accumNorm": 331.8,
            "thresholdP20": 286.9,
            "thresholdP10": 256.2
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.3,
            "accumObs": 257.7,
            "accumNorm": 331.2,
            "thresholdP20": 291.5,
            "thresholdP10": 259.5
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 1.7,
            "accumObs": 259.4,
            "accumNorm": 342.9,
            "thresholdP20": 294.4,
            "thresholdP10": 259.3
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 6.4,
            "accumObs": 265.8,
            "accumNorm": 340.3,
            "thresholdP20": 299,
            "thresholdP10": 260
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 5.8,
            "accumObs": 271.6,
            "accumNorm": 345.6,
            "thresholdP20": 299.6,
            "thresholdP10": 251.3
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.8,
            "accumObs": 272.4,
            "accumNorm": 347.3,
            "thresholdP20": 300.4,
            "thresholdP10": 246.6
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 3.8,
            "accumObs": 276.2,
            "accumNorm": 345.3,
            "thresholdP20": 305,
            "thresholdP10": 249.9
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 13.7,
            "accumObs": 289.9,
            "accumNorm": 348.7,
            "thresholdP20": 308.1,
            "thresholdP10": 252.6
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.5,
            "accumObs": 294.4,
            "accumNorm": 337.4,
            "thresholdP20": 312.1,
            "thresholdP10": 257.8
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.9,
            "accumObs": 298.3,
            "accumNorm": 343.6,
            "thresholdP20": 315.6,
            "thresholdP10": 266.6
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "sandia",
          "distrito": "SANDIA",
          "departamento": "PUNO",
          "provincia": "SANDIA",
          "lat": -14.3333,
          "lon": -69.4333,
          "altitud_msnm": 2178
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 466.4,
        "normalClimatologicaMm": 478.35,
        "anomaliaPorcentual": -2.5,
        "clasificacion": {
          "codigo": "NORMAL",
          "etiquetaAmigable": "Lluvia Normal",
          "colorHex": "#475569",
          "bgHex": "#f1f5f9",
          "borderHex": "#cbd5e1",
          "nivelAlerta": 0,
          "diagnostico": "En los últimos 90 días la lluvia acumulada (466.4 mm) se comportó en equilibrio con la historia climatológica.",
          "recomendacionAccion": "Operación regular: las lluvias se encuentran en el equilibrio histórico."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 379.35,
          "limiteEscasoP20": 413.76,
          "limiteLigBajoP40": 464.04,
          "normalMedianaP50": 478.35,
          "limiteAbundanteP60": 521.82,
          "limiteExcesivoP80": 581.54
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 516.1,
            "thresholdP20": 411.7,
            "thresholdP10": 313
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 519,
            "thresholdP20": 409.4,
            "thresholdP10": 326.3
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 523,
            "thresholdP20": 409,
            "thresholdP10": 330.6
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 1.2,
            "accumObs": 1.4,
            "accumNorm": 524.5,
            "thresholdP20": 409,
            "thresholdP10": 298.1
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 4.1,
            "accumObs": 5.5,
            "accumNorm": 520.3,
            "thresholdP20": 408.5,
            "thresholdP10": 294
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0.5,
            "accumObs": 6,
            "accumNorm": 512.3,
            "thresholdP20": 395.1,
            "thresholdP10": 290.8
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.7,
            "accumObs": 6.7,
            "accumNorm": 514.4,
            "thresholdP20": 393,
            "thresholdP10": 286.2
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 6,
            "accumObs": 12.7,
            "accumNorm": 511.9,
            "thresholdP20": 391.7,
            "thresholdP10": 285.8
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 7.4,
            "accumObs": 20.1,
            "accumNorm": 514.5,
            "thresholdP20": 394.6,
            "thresholdP10": 283.1
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0.4,
            "accumObs": 20.5,
            "accumNorm": 517.8,
            "thresholdP20": 395.7,
            "thresholdP10": 283.9
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0.7,
            "accumObs": 21.2,
            "accumNorm": 501.8,
            "thresholdP20": 403.1,
            "thresholdP10": 289.4
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0.8,
            "accumObs": 22,
            "accumNorm": 501.1,
            "thresholdP20": 412.5,
            "thresholdP10": 285.3
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 1.8,
            "accumObs": 23.8,
            "accumNorm": 492.4,
            "thresholdP20": 398.8,
            "thresholdP10": 280.5
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 23.8,
            "accumNorm": 478.5,
            "thresholdP20": 397.3,
            "thresholdP10": 275.8
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 23.8,
            "accumNorm": 478,
            "thresholdP20": 393.6,
            "thresholdP10": 275.3
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 2,
            "accumObs": 25.8,
            "accumNorm": 479.1,
            "thresholdP20": 392,
            "thresholdP10": 273.3
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 4.8,
            "accumObs": 30.6,
            "accumNorm": 478.5,
            "thresholdP20": 389.9,
            "thresholdP10": 259.6
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 13.5,
            "accumObs": 44.1,
            "accumNorm": 474.7,
            "thresholdP20": 390,
            "thresholdP10": 253.7
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 3.1,
            "accumObs": 47.2,
            "accumNorm": 474.9,
            "thresholdP20": 382.1,
            "thresholdP10": 253.7
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 1.6,
            "accumObs": 48.8,
            "accumNorm": 468.9,
            "thresholdP20": 368.7,
            "thresholdP10": 254.2
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 5.2,
            "accumObs": 54,
            "accumNorm": 463.5,
            "thresholdP20": 366,
            "thresholdP10": 253.9
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 12.8,
            "accumObs": 66.8,
            "accumNorm": 468.2,
            "thresholdP20": 361,
            "thresholdP10": 254.3
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 1.7,
            "accumObs": 68.5,
            "accumNorm": 462.8,
            "thresholdP20": 358,
            "thresholdP10": 265.3
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 10.1,
            "accumObs": 78.6,
            "accumNorm": 459.4,
            "thresholdP20": 356.6,
            "thresholdP10": 268.8
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 27.9,
            "accumObs": 106.5,
            "accumNorm": 460.2,
            "thresholdP20": 353.9,
            "thresholdP10": 274.9
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 17.2,
            "accumObs": 123.7,
            "accumNorm": 458.3,
            "thresholdP20": 355.9,
            "thresholdP10": 275.7
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 10.1,
            "accumObs": 133.8,
            "accumNorm": 452.9,
            "thresholdP20": 357.1,
            "thresholdP10": 268.7
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 18.7,
            "accumObs": 152.5,
            "accumNorm": 452.8,
            "thresholdP20": 352.9,
            "thresholdP10": 280.3
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 4.3,
            "accumObs": 156.8,
            "accumNorm": 436.2,
            "thresholdP20": 351.8,
            "thresholdP10": 281.6
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 11.3,
            "accumObs": 168.1,
            "accumNorm": 421.2,
            "thresholdP20": 350.8,
            "thresholdP10": 282.8
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 10.6,
            "accumObs": 178.7,
            "accumNorm": 412.9,
            "thresholdP20": 350.6,
            "thresholdP10": 282.3
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 6.3,
            "accumObs": 185,
            "accumNorm": 418.4,
            "thresholdP20": 350.3,
            "thresholdP10": 282.1
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0.9,
            "accumObs": 185.9,
            "accumNorm": 420.5,
            "thresholdP20": 332.9,
            "thresholdP10": 285
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 185.9,
            "accumNorm": 424.5,
            "thresholdP20": 333.4,
            "thresholdP10": 290.2
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 2,
            "accumObs": 187.9,
            "accumNorm": 423.6,
            "thresholdP20": 344.2,
            "thresholdP10": 290.2
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.3,
            "accumObs": 188.2,
            "accumNorm": 417.3,
            "thresholdP20": 344.2,
            "thresholdP10": 290.3
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 2.4,
            "accumObs": 190.6,
            "accumNorm": 418.9,
            "thresholdP20": 342.8,
            "thresholdP10": 291.3
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 9.8,
            "accumObs": 200.4,
            "accumNorm": 421.9,
            "thresholdP20": 343.7,
            "thresholdP10": 288.9
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 2.4,
            "accumObs": 202.8,
            "accumNorm": 421.6,
            "thresholdP20": 345.1,
            "thresholdP10": 245.4
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 6.5,
            "accumObs": 209.3,
            "accumNorm": 420.6,
            "thresholdP20": 343.5,
            "thresholdP10": 243.5
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 6.5,
            "accumObs": 215.8,
            "accumNorm": 406.6,
            "thresholdP20": 343.3,
            "thresholdP10": 245.2
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0,
            "accumObs": 215.8,
            "accumNorm": 397,
            "thresholdP20": 342.3,
            "thresholdP10": 246.6
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.7,
            "accumObs": 216.5,
            "accumNorm": 398.7,
            "thresholdP20": 340.9,
            "thresholdP10": 247.8
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 10.1,
            "accumObs": 226.6,
            "accumNorm": 398.7,
            "thresholdP20": 334,
            "thresholdP10": 251.1
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 24.2,
            "accumObs": 250.8,
            "accumNorm": 400.5,
            "thresholdP20": 332.6,
            "thresholdP10": 250.9
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 9.3,
            "accumObs": 260.1,
            "accumNorm": 402.5,
            "thresholdP20": 334.8,
            "thresholdP10": 228.4
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.4,
            "accumObs": 266.5,
            "accumNorm": 394.3,
            "thresholdP20": 337.1,
            "thresholdP10": 229
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3,
            "accumObs": 269.5,
            "accumNorm": 405.4,
            "thresholdP20": 354,
            "thresholdP10": 230.2
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 9.5,
            "accumObs": 279,
            "accumNorm": 410.5,
            "thresholdP20": 340.6,
            "thresholdP10": 230
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 5.5,
            "accumObs": 284.5,
            "accumNorm": 411,
            "thresholdP20": 338.6,
            "thresholdP10": 233.3
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 9.6,
            "accumObs": 294.1,
            "accumNorm": 407.5,
            "thresholdP20": 338,
            "thresholdP10": 239.7
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 24.4,
            "accumObs": 318.5,
            "accumNorm": 407.9,
            "thresholdP20": 340.6,
            "thresholdP10": 243.6
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 4.1,
            "accumObs": 322.6,
            "accumNorm": 405.4,
            "thresholdP20": 342.1,
            "thresholdP10": 246.6
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 5.6,
            "accumObs": 328.2,
            "accumNorm": 419.1,
            "thresholdP20": 349.8,
            "thresholdP10": 249.4
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 13.1,
            "accumObs": 341.3,
            "accumNorm": 413.4,
            "thresholdP20": 349.4,
            "thresholdP10": 254.7
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.5,
            "accumObs": 343.8,
            "accumNorm": 410.1,
            "thresholdP20": 352.1,
            "thresholdP10": 253.2
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 2.4,
            "accumObs": 346.2,
            "accumNorm": 413.9,
            "thresholdP20": 357.5,
            "thresholdP10": 258.8
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 4.2,
            "accumObs": 350.4,
            "accumNorm": 416.5,
            "thresholdP20": 353.6,
            "thresholdP10": 261.1
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0.7,
            "accumObs": 351.1,
            "accumNorm": 425.7,
            "thresholdP20": 359.7,
            "thresholdP10": 261.1
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 1,
            "accumObs": 352.1,
            "accumNorm": 432.5,
            "thresholdP20": 368.6,
            "thresholdP10": 266
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 5.7,
            "accumObs": 357.8,
            "accumNorm": 434.3,
            "thresholdP20": 365.7,
            "thresholdP10": 273.8
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 5,
            "accumObs": 362.8,
            "accumNorm": 435.1,
            "thresholdP20": 357.5,
            "thresholdP10": 285.6
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.1,
            "accumObs": 362.9,
            "accumNorm": 430.1,
            "thresholdP20": 353.5,
            "thresholdP10": 298.1
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 362.9,
            "accumNorm": 436.1,
            "thresholdP20": 349.2,
            "thresholdP10": 304.2
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 362.9,
            "accumNorm": 435.4,
            "thresholdP20": 351,
            "thresholdP10": 308.9
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.5,
            "accumObs": 363.4,
            "accumNorm": 438.5,
            "thresholdP20": 348.4,
            "thresholdP10": 310
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.4,
            "accumObs": 364.8,
            "accumNorm": 435.5,
            "thresholdP20": 353.4,
            "thresholdP10": 309.5
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.9,
            "accumObs": 370.7,
            "accumNorm": 443.5,
            "thresholdP20": 361.8,
            "thresholdP10": 296.1
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 11,
            "accumObs": 381.7,
            "accumNorm": 446.2,
            "thresholdP20": 369,
            "thresholdP10": 294.2
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 3.3,
            "accumObs": 385,
            "accumNorm": 447.8,
            "thresholdP20": 382.6,
            "thresholdP10": 290.6
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 1.5,
            "accumObs": 386.5,
            "accumNorm": 441.9,
            "thresholdP20": 390.3,
            "thresholdP10": 295.4
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 2.1,
            "accumObs": 388.6,
            "accumNorm": 445.8,
            "thresholdP20": 394.8,
            "thresholdP10": 292.4
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 3.1,
            "accumObs": 391.7,
            "accumNorm": 453.1,
            "thresholdP20": 396.6,
            "thresholdP10": 294.6
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 8.3,
            "accumObs": 400,
            "accumNorm": 453.8,
            "thresholdP20": 393.2,
            "thresholdP10": 302.1
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 2.9,
            "accumObs": 402.9,
            "accumNorm": 462.9,
            "thresholdP20": 385.8,
            "thresholdP10": 326.5
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.1,
            "accumObs": 403,
            "accumNorm": 464.8,
            "thresholdP20": 388.4,
            "thresholdP10": 329.3
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 2.3,
            "accumObs": 405.3,
            "accumNorm": 465.2,
            "thresholdP20": 393.6,
            "thresholdP10": 329.9
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 4.2,
            "accumObs": 409.5,
            "accumNorm": 471.5,
            "thresholdP20": 400.3,
            "thresholdP10": 330.2
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 4.4,
            "accumObs": 413.9,
            "accumNorm": 475,
            "thresholdP20": 404.6,
            "thresholdP10": 333.3
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 6.8,
            "accumObs": 420.7,
            "accumNorm": 479.7,
            "thresholdP20": 407.3,
            "thresholdP10": 335.9
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 4.8,
            "accumObs": 425.5,
            "accumNorm": 482,
            "thresholdP20": 417.9,
            "thresholdP10": 335.7
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.3,
            "accumObs": 425.8,
            "accumNorm": 485,
            "thresholdP20": 424.4,
            "thresholdP10": 338.2
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 1.7,
            "accumObs": 427.5,
            "accumNorm": 489.9,
            "thresholdP20": 424.6,
            "thresholdP10": 332.4
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 6.4,
            "accumObs": 433.9,
            "accumNorm": 491.9,
            "thresholdP20": 424.1,
            "thresholdP10": 337.5
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 5.8,
            "accumObs": 439.7,
            "accumNorm": 483.7,
            "thresholdP20": 425.5,
            "thresholdP10": 346.4
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.8,
            "accumObs": 440.5,
            "accumNorm": 478.7,
            "thresholdP20": 426.4,
            "thresholdP10": 352.6
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 3.8,
            "accumObs": 444.3,
            "accumNorm": 482.3,
            "thresholdP20": 420.9,
            "thresholdP10": 359
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 13.7,
            "accumObs": 458,
            "accumNorm": 482.6,
            "thresholdP20": 420.3,
            "thresholdP10": 366.1
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 4.5,
            "accumObs": 462.5,
            "accumNorm": 481.4,
            "thresholdP20": 419.5,
            "thresholdP10": 373.2
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.9,
            "accumObs": 466.4,
            "accumNorm": 478.4,
            "thresholdP20": 413.8,
            "thresholdP10": 379.4
          }
        ]
      }
    }
  },
  "sicuani": {
    "info": {
      "id": "sicuani",
      "distrito": "SICUANI",
      "departamento": "CUSCO",
      "provincia": "CANCHIS",
      "ubigeo": "210000",
      "lat": -14.2833,
      "lon": -71.2333,
      "altitud_msnm": 3550,
      "svgX": 338.4,
      "svgY": 272.8
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "sicuani",
          "distrito": "SICUANI",
          "departamento": "CUSCO",
          "provincia": "CANCHIS",
          "lat": -14.2833,
          "lon": -71.2333,
          "altitud_msnm": 3550
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 19.5,
        "normalClimatologicaMm": 83.35,
        "anomaliaPorcentual": -76.6,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 19.5 mm frente a una normal de 83.35 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 54.42,
          "limiteEscasoP20": 64.08,
          "limiteLigBajoP40": 71.14,
          "normalMedianaP50": 83.35,
          "limiteAbundanteP60": 92.56,
          "limiteExcesivoP80": 110.46
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 1.1,
            "accumObs": 1.1,
            "accumNorm": 39.7,
            "thresholdP20": 24.7,
            "thresholdP10": 23.8
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.7,
            "accumObs": 1.8,
            "accumNorm": 39.7,
            "thresholdP20": 24.7,
            "thresholdP10": 23.3
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.5,
            "accumObs": 2.3,
            "accumNorm": 41.5,
            "thresholdP20": 27.2,
            "thresholdP10": 23.7
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 2.3,
            "accumNorm": 42.7,
            "thresholdP20": 27.5,
            "thresholdP10": 24
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 2.3,
            "accumNorm": 44.3,
            "thresholdP20": 29.4,
            "thresholdP10": 24.1
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.4,
            "accumObs": 2.7,
            "accumNorm": 45.2,
            "thresholdP20": 29.6,
            "thresholdP10": 24.2
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 3.6,
            "accumNorm": 42.8,
            "thresholdP20": 31.3,
            "thresholdP10": 25.6
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 6.7,
            "accumObs": 10.3,
            "accumNorm": 45.1,
            "thresholdP20": 34.5,
            "thresholdP10": 27.8
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 2.3,
            "accumObs": 12.6,
            "accumNorm": 46,
            "thresholdP20": 35.3,
            "thresholdP10": 29
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 49.4,
            "thresholdP20": 37.5,
            "thresholdP10": 30.6
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 51.5,
            "thresholdP20": 39.9,
            "thresholdP10": 33.8
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 53,
            "thresholdP20": 38.5,
            "thresholdP10": 35.7
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 56.2,
            "thresholdP20": 40.5,
            "thresholdP10": 35
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 58.1,
            "thresholdP20": 40.2,
            "thresholdP10": 35.1
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 56.2,
            "thresholdP20": 42.7,
            "thresholdP10": 38.9
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 58,
            "thresholdP20": 45.1,
            "thresholdP10": 37.5
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 12.6,
            "accumNorm": 58.9,
            "thresholdP20": 44.6,
            "thresholdP10": 37.1
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.1,
            "accumObs": 12.7,
            "accumNorm": 60.5,
            "thresholdP20": 44.6,
            "thresholdP10": 37.2
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 63.7,
            "thresholdP20": 45.8,
            "thresholdP10": 37.3
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 63.8,
            "thresholdP20": 46.5,
            "thresholdP10": 37.6
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 64.8,
            "thresholdP20": 46.8,
            "thresholdP10": 39.2
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 66.5,
            "thresholdP20": 46.6,
            "thresholdP10": 40.8
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 68.8,
            "thresholdP20": 49.9,
            "thresholdP10": 44.2
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.2,
            "accumObs": 12.9,
            "accumNorm": 72.7,
            "thresholdP20": 51.6,
            "thresholdP10": 48
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0.2,
            "accumObs": 13.1,
            "accumNorm": 73.9,
            "thresholdP20": 54.1,
            "thresholdP10": 50.2
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 13.1,
            "accumNorm": 71.1,
            "thresholdP20": 54.4,
            "thresholdP10": 53.2
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.4,
            "accumObs": 13.5,
            "accumNorm": 73.7,
            "thresholdP20": 56.5,
            "thresholdP10": 45.5
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.6,
            "accumObs": 15.1,
            "accumNorm": 77.4,
            "thresholdP20": 61,
            "thresholdP10": 50.2
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 1.7,
            "accumObs": 16.8,
            "accumNorm": 78.2,
            "thresholdP20": 63,
            "thresholdP10": 53.3
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.7,
            "accumObs": 19.5,
            "accumNorm": 83.4,
            "thresholdP20": 64.1,
            "thresholdP10": 54.4
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "sicuani",
          "distrito": "SICUANI",
          "departamento": "CUSCO",
          "provincia": "CANCHIS",
          "lat": -14.2833,
          "lon": -71.2333,
          "altitud_msnm": 3550
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 60.5,
        "normalClimatologicaMm": 119.15,
        "anomaliaPorcentual": -49.2,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 60.5 mm frente a una normal de 119.15 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 88.73,
          "limiteEscasoP20": 91.04,
          "limiteLigBajoP40": 108.88,
          "normalMedianaP50": 119.15,
          "limiteAbundanteP60": 126.46,
          "limiteExcesivoP80": 157.42
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.9,
            "accumObs": 0.9,
            "accumNorm": 26.4,
            "thresholdP20": 18.3,
            "thresholdP10": 14.2
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 2.6,
            "accumObs": 3.5,
            "accumNorm": 26.4,
            "thresholdP20": 18.5,
            "thresholdP10": 14.2
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 3.5,
            "accumNorm": 26.8,
            "thresholdP20": 18.9,
            "thresholdP10": 14.5
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 3.5,
            "accumNorm": 27.4,
            "thresholdP20": 18.8,
            "thresholdP10": 15.1
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 3.5,
            "accumNorm": 27.1,
            "thresholdP20": 19.3,
            "thresholdP10": 14.8
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.1,
            "accumObs": 3.6,
            "accumNorm": 27.3,
            "thresholdP20": 19.3,
            "thresholdP10": 14.8
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.4,
            "accumObs": 4,
            "accumNorm": 27.7,
            "thresholdP20": 19.2,
            "thresholdP10": 15.9
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0.1,
            "accumObs": 4.1,
            "accumNorm": 28,
            "thresholdP20": 19.2,
            "thresholdP10": 16.4
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 4.1,
            "accumNorm": 28.2,
            "thresholdP20": 20.1,
            "thresholdP10": 17.1
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0.6,
            "accumObs": 4.7,
            "accumNorm": 28.3,
            "thresholdP20": 20.2,
            "thresholdP10": 17.6
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.7,
            "accumObs": 5.4,
            "accumNorm": 29.1,
            "thresholdP20": 21.7,
            "thresholdP10": 18.9
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.3,
            "accumObs": 6.7,
            "accumNorm": 29.4,
            "thresholdP20": 21.1,
            "thresholdP10": 18.3
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.6,
            "accumObs": 7.3,
            "accumNorm": 30.9,
            "thresholdP20": 21.3,
            "thresholdP10": 19.2
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.6,
            "accumObs": 9.9,
            "accumNorm": 33.4,
            "thresholdP20": 21.8,
            "thresholdP10": 19
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 3.7,
            "accumObs": 13.6,
            "accumNorm": 34.3,
            "thresholdP20": 21.6,
            "thresholdP10": 19.1
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 1.9,
            "accumObs": 15.5,
            "accumNorm": 36.3,
            "thresholdP20": 21.3,
            "thresholdP10": 19.8
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 2,
            "accumObs": 17.5,
            "accumNorm": 37.9,
            "thresholdP20": 22.3,
            "thresholdP10": 21.2
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.1,
            "accumObs": 19.6,
            "accumNorm": 38.7,
            "thresholdP20": 23.6,
            "thresholdP10": 21.3
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.8,
            "accumObs": 23.4,
            "accumNorm": 40.2,
            "thresholdP20": 24,
            "thresholdP10": 22.8
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.8,
            "accumObs": 26.2,
            "accumNorm": 41.7,
            "thresholdP20": 26.3,
            "thresholdP10": 24.6
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 3.3,
            "accumObs": 29.5,
            "accumNorm": 41.8,
            "thresholdP20": 26.9,
            "thresholdP10": 25
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.9,
            "accumObs": 30.4,
            "accumNorm": 44,
            "thresholdP20": 30.8,
            "thresholdP10": 25.6
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1.6,
            "accumObs": 32,
            "accumNorm": 44,
            "thresholdP20": 31.1,
            "thresholdP10": 26.7
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.7,
            "accumObs": 33.7,
            "accumNorm": 46.6,
            "thresholdP20": 31.7,
            "thresholdP10": 27.7
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 35,
            "accumNorm": 48.3,
            "thresholdP20": 33,
            "thresholdP10": 29.5
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 35,
            "accumNorm": 49.5,
            "thresholdP20": 34.5,
            "thresholdP10": 29.7
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4,
            "accumObs": 39,
            "accumNorm": 49.6,
            "thresholdP20": 36.8,
            "thresholdP10": 32.9
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2,
            "accumObs": 41,
            "accumNorm": 51.9,
            "thresholdP20": 37.7,
            "thresholdP10": 33.5
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 41,
            "accumNorm": 55.5,
            "thresholdP20": 38.6,
            "thresholdP10": 33.8
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 41,
            "accumNorm": 56.5,
            "thresholdP20": 39,
            "thresholdP10": 34.4
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 1.1,
            "accumObs": 42.1,
            "accumNorm": 57,
            "thresholdP20": 39.1,
            "thresholdP10": 35.2
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.7,
            "accumObs": 42.8,
            "accumNorm": 60.3,
            "thresholdP20": 39.3,
            "thresholdP10": 35.5
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.5,
            "accumObs": 43.3,
            "accumNorm": 61.2,
            "thresholdP20": 44,
            "thresholdP10": 35.1
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 43.3,
            "accumNorm": 62.7,
            "thresholdP20": 45.6,
            "thresholdP10": 34.9
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 43.3,
            "accumNorm": 64.5,
            "thresholdP20": 47.9,
            "thresholdP10": 35.6
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.4,
            "accumObs": 43.7,
            "accumNorm": 66,
            "thresholdP20": 47.9,
            "thresholdP10": 38.6
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 44.6,
            "accumNorm": 67.9,
            "thresholdP20": 49.2,
            "thresholdP10": 39.4
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 6.7,
            "accumObs": 51.3,
            "accumNorm": 69,
            "thresholdP20": 49.8,
            "thresholdP10": 41.2
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 2.3,
            "accumObs": 53.6,
            "accumNorm": 68.8,
            "thresholdP20": 50.2,
            "thresholdP10": 41.9
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 72,
            "thresholdP20": 56.6,
            "thresholdP10": 42.5
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 72.8,
            "thresholdP20": 57.4,
            "thresholdP10": 46.3
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 75,
            "thresholdP20": 57.4,
            "thresholdP10": 47.5
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 78,
            "thresholdP20": 58.3,
            "thresholdP10": 50.9
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 79.6,
            "thresholdP20": 59.2,
            "thresholdP10": 51.1
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 79.8,
            "thresholdP20": 60.4,
            "thresholdP10": 51.8
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 83.6,
            "thresholdP20": 61,
            "thresholdP10": 53.6
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 53.6,
            "accumNorm": 85.6,
            "thresholdP20": 65.6,
            "thresholdP10": 56.5
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.1,
            "accumObs": 53.7,
            "accumNorm": 88.9,
            "thresholdP20": 66.8,
            "thresholdP10": 58.8
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 53.7,
            "accumNorm": 92.1,
            "thresholdP20": 67.4,
            "thresholdP10": 58.3
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 53.7,
            "accumNorm": 94.2,
            "thresholdP20": 67.9,
            "thresholdP10": 58.4
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 53.7,
            "accumNorm": 95.8,
            "thresholdP20": 68.1,
            "thresholdP10": 59
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 53.7,
            "accumNorm": 97.3,
            "thresholdP20": 70.1,
            "thresholdP10": 59.1
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 53.7,
            "accumNorm": 98.4,
            "thresholdP20": 70.6,
            "thresholdP10": 60.3
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.2,
            "accumObs": 53.9,
            "accumNorm": 101.9,
            "thresholdP20": 74.3,
            "thresholdP10": 64.7
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0.2,
            "accumObs": 54.1,
            "accumNorm": 105.5,
            "thresholdP20": 76.8,
            "thresholdP10": 69.8
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 54.1,
            "accumNorm": 106.9,
            "thresholdP20": 82,
            "thresholdP10": 73.7
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.4,
            "accumObs": 54.5,
            "accumNorm": 109.8,
            "thresholdP20": 84.8,
            "thresholdP10": 76.3
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.6,
            "accumObs": 56.1,
            "accumNorm": 111,
            "thresholdP20": 89.1,
            "thresholdP10": 79.2
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 1.7,
            "accumObs": 57.8,
            "accumNorm": 117.2,
            "thresholdP20": 89.6,
            "thresholdP10": 84.7
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.7,
            "accumObs": 60.5,
            "accumNorm": 119.2,
            "thresholdP20": 91,
            "thresholdP10": 88.7
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "sicuani",
          "distrito": "SICUANI",
          "departamento": "CUSCO",
          "provincia": "CANCHIS",
          "lat": -14.2833,
          "lon": -71.2333,
          "altitud_msnm": 3550
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 78.8,
        "normalClimatologicaMm": 134.45,
        "anomaliaPorcentual": -41.4,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 78.8 mm frente a una normal de 134.45 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 96.46,
          "limiteEscasoP20": 103.02,
          "limiteLigBajoP40": 128.62,
          "normalMedianaP50": 134.45,
          "limiteAbundanteP60": 139.76,
          "limiteExcesivoP80": 172.92
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 58.1,
            "thresholdP20": 38,
            "thresholdP10": 31.7
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 56.8,
            "thresholdP20": 36.3,
            "thresholdP10": 30.5
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 56.3,
            "thresholdP20": 32.4,
            "thresholdP10": 28.5
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 55.6,
            "thresholdP20": 32.5,
            "thresholdP10": 28.5
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 51.7,
            "thresholdP20": 30.1,
            "thresholdP10": 28.7
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 49.3,
            "thresholdP20": 29.3,
            "thresholdP10": 28.4
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 1.1,
            "accumObs": 1.3,
            "accumNorm": 48,
            "thresholdP20": 29,
            "thresholdP10": 27.1
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 43.6,
            "thresholdP20": 28.6,
            "thresholdP10": 25.9
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 42.8,
            "thresholdP20": 27.3,
            "thresholdP10": 24.4
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 42.6,
            "thresholdP20": 27.1,
            "thresholdP10": 23.3
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 41.9,
            "thresholdP20": 26.9,
            "thresholdP10": 25
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 41.6,
            "thresholdP20": 26.8,
            "thresholdP10": 24.1
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 38.8,
            "thresholdP20": 27.2,
            "thresholdP10": 23.5
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 38.1,
            "thresholdP20": 26.7,
            "thresholdP10": 20.2
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 1.3,
            "accumNorm": 38.4,
            "thresholdP20": 27,
            "thresholdP10": 21.8
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0.1,
            "accumObs": 1.4,
            "accumNorm": 36.7,
            "thresholdP20": 26.3,
            "thresholdP10": 23.5
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0.1,
            "accumObs": 1.5,
            "accumNorm": 36.5,
            "thresholdP20": 25.4,
            "thresholdP10": 23.1
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 1.4,
            "accumObs": 2.9,
            "accumNorm": 35.6,
            "thresholdP20": 25.7,
            "thresholdP10": 22.5
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 0.4,
            "accumObs": 3.3,
            "accumNorm": 34.7,
            "thresholdP20": 28.3,
            "thresholdP10": 23
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 1.1,
            "accumObs": 4.4,
            "accumNorm": 33.7,
            "thresholdP20": 27.6,
            "thresholdP10": 22.9
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 4.4,
            "accumNorm": 34.2,
            "thresholdP20": 27.6,
            "thresholdP10": 22.8
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 4.4,
            "accumNorm": 34.2,
            "thresholdP20": 26.3,
            "thresholdP10": 22.8
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 4.4,
            "accumNorm": 34.2,
            "thresholdP20": 26,
            "thresholdP10": 22.7
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0.1,
            "accumObs": 4.5,
            "accumNorm": 35.3,
            "thresholdP20": 25.7,
            "thresholdP10": 22.6
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 2.7,
            "accumObs": 7.2,
            "accumNorm": 37.3,
            "thresholdP20": 25.7,
            "thresholdP10": 21.7
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 10.4,
            "accumObs": 17.6,
            "accumNorm": 36.6,
            "thresholdP20": 26.5,
            "thresholdP10": 23
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 17.6,
            "accumNorm": 35.9,
            "thresholdP20": 26.2,
            "thresholdP10": 22.7
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 17.6,
            "accumNorm": 35.6,
            "thresholdP20": 26.8,
            "thresholdP10": 22.9
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0.3,
            "accumObs": 17.9,
            "accumNorm": 37.2,
            "thresholdP20": 26.8,
            "thresholdP10": 23.2
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.4,
            "accumObs": 18.3,
            "accumNorm": 38,
            "thresholdP20": 27.7,
            "thresholdP10": 23.8
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 0.9,
            "accumObs": 19.2,
            "accumNorm": 39.1,
            "thresholdP20": 26.6,
            "thresholdP10": 23.7
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 2.6,
            "accumObs": 21.8,
            "accumNorm": 41.5,
            "thresholdP20": 26.4,
            "thresholdP10": 23.3
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 21.8,
            "accumNorm": 42.3,
            "thresholdP20": 24.8,
            "thresholdP10": 23.1
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 21.8,
            "accumNorm": 42.7,
            "thresholdP20": 23.5,
            "thresholdP10": 22.8
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 21.8,
            "accumNorm": 43.4,
            "thresholdP20": 24.3,
            "thresholdP10": 22
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.1,
            "accumObs": 21.9,
            "accumNorm": 42.5,
            "thresholdP20": 25.1,
            "thresholdP10": 22.1
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.4,
            "accumObs": 22.3,
            "accumNorm": 42.9,
            "thresholdP20": 26.4,
            "thresholdP10": 23
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0.1,
            "accumObs": 22.4,
            "accumNorm": 41.3,
            "thresholdP20": 26.8,
            "thresholdP10": 22.9
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 22.4,
            "accumNorm": 41.5,
            "thresholdP20": 28.1,
            "thresholdP10": 23.4
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0.6,
            "accumObs": 23,
            "accumNorm": 41.1,
            "thresholdP20": 28.1,
            "thresholdP10": 23.5
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.7,
            "accumObs": 23.7,
            "accumNorm": 39.4,
            "thresholdP20": 28.2,
            "thresholdP10": 25.2
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.3,
            "accumObs": 25,
            "accumNorm": 41,
            "thresholdP20": 28.3,
            "thresholdP10": 25.2
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.6,
            "accumObs": 25.6,
            "accumNorm": 42.4,
            "thresholdP20": 28.2,
            "thresholdP10": 25.9
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 2.6,
            "accumObs": 28.2,
            "accumNorm": 43.1,
            "thresholdP20": 28.5,
            "thresholdP10": 25.9
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 3.7,
            "accumObs": 31.9,
            "accumNorm": 44.8,
            "thresholdP20": 29,
            "thresholdP10": 26.1
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 1.9,
            "accumObs": 33.8,
            "accumNorm": 47.4,
            "thresholdP20": 29.2,
            "thresholdP10": 25.6
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 2,
            "accumObs": 35.8,
            "accumNorm": 49.4,
            "thresholdP20": 30.4,
            "thresholdP10": 27.8
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.1,
            "accumObs": 37.9,
            "accumNorm": 49.8,
            "thresholdP20": 31.9,
            "thresholdP10": 27.6
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.8,
            "accumObs": 41.7,
            "accumNorm": 51.1,
            "thresholdP20": 33,
            "thresholdP10": 27.8
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.8,
            "accumObs": 44.5,
            "accumNorm": 51.5,
            "thresholdP20": 33.9,
            "thresholdP10": 29.6
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 3.3,
            "accumObs": 47.8,
            "accumNorm": 54.1,
            "thresholdP20": 36.7,
            "thresholdP10": 30.6
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.9,
            "accumObs": 48.7,
            "accumNorm": 55.3,
            "thresholdP20": 39.5,
            "thresholdP10": 31.8
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1.6,
            "accumObs": 50.3,
            "accumNorm": 55.6,
            "thresholdP20": 40.7,
            "thresholdP10": 33
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.7,
            "accumObs": 52,
            "accumNorm": 56.2,
            "thresholdP20": 41,
            "thresholdP10": 33.5
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 1.3,
            "accumObs": 53.3,
            "accumNorm": 56.5,
            "thresholdP20": 41.3,
            "thresholdP10": 36.4
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 0,
            "accumObs": 53.3,
            "accumNorm": 57.5,
            "thresholdP20": 41.7,
            "thresholdP10": 36.6
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4,
            "accumObs": 57.3,
            "accumNorm": 57.1,
            "thresholdP20": 47.4,
            "thresholdP10": 36.6
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2,
            "accumObs": 59.3,
            "accumNorm": 58.7,
            "thresholdP20": 48.6,
            "thresholdP10": 37.4
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 59.3,
            "accumNorm": 62.1,
            "thresholdP20": 48.6,
            "thresholdP10": 37.8
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 59.3,
            "accumNorm": 63.5,
            "thresholdP20": 47.9,
            "thresholdP10": 38.7
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 1.1,
            "accumObs": 60.4,
            "accumNorm": 63.5,
            "thresholdP20": 50.1,
            "thresholdP10": 38.9
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.7,
            "accumObs": 61.1,
            "accumNorm": 65,
            "thresholdP20": 47.5,
            "thresholdP10": 39.2
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.5,
            "accumObs": 61.6,
            "accumNorm": 68.4,
            "thresholdP20": 56.1,
            "thresholdP10": 39.2
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 61.6,
            "accumNorm": 71,
            "thresholdP20": 57.1,
            "thresholdP10": 39.3
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 61.6,
            "accumNorm": 71.3,
            "thresholdP20": 58.3,
            "thresholdP10": 40.5
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.4,
            "accumObs": 62,
            "accumNorm": 74,
            "thresholdP20": 58.7,
            "thresholdP10": 43.5
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 62.9,
            "accumNorm": 75.4,
            "thresholdP20": 60.2,
            "thresholdP10": 45.1
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 6.7,
            "accumObs": 69.6,
            "accumNorm": 77.8,
            "thresholdP20": 61.6,
            "thresholdP10": 47.4
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 2.3,
            "accumObs": 71.9,
            "accumNorm": 80.7,
            "thresholdP20": 62.7,
            "thresholdP10": 48.2
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 83.9,
            "thresholdP20": 65.3,
            "thresholdP10": 48.4
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 83.6,
            "thresholdP20": 66.6,
            "thresholdP10": 50.6
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 85,
            "thresholdP20": 66.7,
            "thresholdP10": 53.5
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 86.5,
            "thresholdP20": 70.7,
            "thresholdP10": 53.8
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 89.2,
            "thresholdP20": 71,
            "thresholdP10": 54.3
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 89.1,
            "thresholdP20": 71.9,
            "thresholdP10": 58.1
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 92.4,
            "thresholdP20": 73.3,
            "thresholdP10": 63.4
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 71.9,
            "accumNorm": 94.1,
            "thresholdP20": 76.6,
            "thresholdP10": 65.4
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.1,
            "accumObs": 72,
            "accumNorm": 98.1,
            "thresholdP20": 79.2,
            "thresholdP10": 67.7
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 72,
            "accumNorm": 103,
            "thresholdP20": 80.1,
            "thresholdP10": 68
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 72,
            "accumNorm": 105.9,
            "thresholdP20": 79.3,
            "thresholdP10": 68.5
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 72,
            "accumNorm": 108,
            "thresholdP20": 79.3,
            "thresholdP10": 72.3
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 72,
            "accumNorm": 109.5,
            "thresholdP20": 79.4,
            "thresholdP10": 72.6
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 72,
            "accumNorm": 110.8,
            "thresholdP20": 79.8,
            "thresholdP10": 75.6
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.2,
            "accumObs": 72.2,
            "accumNorm": 114.6,
            "thresholdP20": 83.3,
            "thresholdP10": 77.8
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0.2,
            "accumObs": 72.4,
            "accumNorm": 120.3,
            "thresholdP20": 85.7,
            "thresholdP10": 80.9
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 72.4,
            "accumNorm": 121.9,
            "thresholdP20": 88,
            "thresholdP10": 83.9
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.4,
            "accumObs": 72.8,
            "accumNorm": 125,
            "thresholdP20": 96.4,
            "thresholdP10": 87.3
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.6,
            "accumObs": 74.4,
            "accumNorm": 127.6,
            "thresholdP20": 99.7,
            "thresholdP10": 90.2
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 1.7,
            "accumObs": 76.1,
            "accumNorm": 129.6,
            "thresholdP20": 101.2,
            "thresholdP10": 95.4
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.7,
            "accumObs": 78.8,
            "accumNorm": 134.5,
            "thresholdP20": 103,
            "thresholdP10": 96.5
          }
        ]
      }
    }
  },
  "santo_tomas": {
    "info": {
      "id": "santo_tomas",
      "distrito": "SANTO TOMAS",
      "departamento": "CUSCO",
      "provincia": "CHUMBIVILCAS",
      "ubigeo": "210000",
      "lat": -14.4458,
      "lon": -71.9833,
      "altitud_msnm": 3660,
      "svgX": 255.6,
      "svgY": 286.3
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "santo_tomas",
          "distrito": "SANTO TOMAS",
          "departamento": "CUSCO",
          "provincia": "CHUMBIVILCAS",
          "lat": -14.4458,
          "lon": -71.9833,
          "altitud_msnm": 3660
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 20.1,
        "normalClimatologicaMm": 86.1,
        "anomaliaPorcentual": -76.7,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 20.1 mm frente a una normal de 86.1 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 54.24,
          "limiteEscasoP20": 66.16,
          "limiteLigBajoP40": 78.7,
          "normalMedianaP50": 86.1,
          "limiteAbundanteP60": 89.96,
          "limiteExcesivoP80": 97.92
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 0.4,
            "accumNorm": 38.1,
            "thresholdP20": 22.3,
            "thresholdP10": 20.8
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.5,
            "accumObs": 0.9,
            "accumNorm": 39,
            "thresholdP20": 23.1,
            "thresholdP10": 21.2
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0.9,
            "accumNorm": 40.2,
            "thresholdP20": 23,
            "thresholdP10": 19.7
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.3,
            "accumObs": 1.2,
            "accumNorm": 39.5,
            "thresholdP20": 23.9,
            "thresholdP10": 21.3
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 41.7,
            "thresholdP20": 25.4,
            "thresholdP10": 21.7
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.3,
            "accumObs": 1.5,
            "accumNorm": 42.3,
            "thresholdP20": 30.1,
            "thresholdP10": 22.6
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.3,
            "accumObs": 2.8,
            "accumNorm": 42.3,
            "thresholdP20": 32,
            "thresholdP10": 29
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 7.5,
            "accumObs": 10.3,
            "accumNorm": 42.8,
            "thresholdP20": 35.9,
            "thresholdP10": 29.9
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.1,
            "accumObs": 10.4,
            "accumNorm": 45.9,
            "thresholdP20": 36.7,
            "thresholdP10": 29.6
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 48,
            "thresholdP20": 36.9,
            "thresholdP10": 31.2
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 49.1,
            "thresholdP20": 37.8,
            "thresholdP10": 32.2
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 49.4,
            "thresholdP20": 38.1,
            "thresholdP10": 32.8
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 51.7,
            "thresholdP20": 38.2,
            "thresholdP10": 32.2
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 54,
            "thresholdP20": 41.1,
            "thresholdP10": 35.1
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 53.1,
            "thresholdP20": 42.9,
            "thresholdP10": 36.6
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 54.7,
            "thresholdP20": 44.3,
            "thresholdP10": 38.6
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 10.4,
            "accumNorm": 60.3,
            "thresholdP20": 44.1,
            "thresholdP10": 38.9
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.2,
            "accumObs": 10.6,
            "accumNorm": 61,
            "thresholdP20": 46.6,
            "thresholdP10": 40.9
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 10.6,
            "accumNorm": 64.2,
            "thresholdP20": 44.3,
            "thresholdP10": 42.1
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0.7,
            "accumObs": 11.3,
            "accumNorm": 64.6,
            "thresholdP20": 47.1,
            "thresholdP10": 39.7
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 66.2,
            "thresholdP20": 48.2,
            "thresholdP10": 37.7
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 66.6,
            "thresholdP20": 42.5,
            "thresholdP10": 39.1
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 68.5,
            "thresholdP20": 42.5,
            "thresholdP10": 38.7
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 71,
            "thresholdP20": 48.1,
            "thresholdP10": 39.3
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 73.3,
            "thresholdP20": 50.9,
            "thresholdP10": 44
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 76,
            "thresholdP20": 55.8,
            "thresholdP10": 44.2
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 78.5,
            "thresholdP20": 60.2,
            "thresholdP10": 44.6
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.1,
            "accumObs": 12.4,
            "accumNorm": 80.7,
            "thresholdP20": 61.6,
            "thresholdP10": 48.3
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 3.9,
            "accumObs": 16.3,
            "accumNorm": 81.4,
            "thresholdP20": 65.1,
            "thresholdP10": 53.8
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.8,
            "accumObs": 20.1,
            "accumNorm": 86.1,
            "thresholdP20": 66.2,
            "thresholdP10": 54.2
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "santo_tomas",
          "distrito": "SANTO TOMAS",
          "departamento": "CUSCO",
          "provincia": "CHUMBIVILCAS",
          "lat": -14.4458,
          "lon": -71.9833,
          "altitud_msnm": 3660
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 69.2,
        "normalClimatologicaMm": 116.4,
        "anomaliaPorcentual": -40.5,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 69.2 mm frente a una normal de 116.4 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 85.01,
          "limiteEscasoP20": 89.74,
          "limiteLigBajoP40": 108.48,
          "normalMedianaP50": 116.4,
          "limiteAbundanteP60": 123.82,
          "limiteExcesivoP80": 135.42
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 2.9,
            "accumObs": 2.9,
            "accumNorm": 23.7,
            "thresholdP20": 12.6,
            "thresholdP10": 7.1
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.7,
            "accumObs": 3.6,
            "accumNorm": 24.7,
            "thresholdP20": 12.6,
            "thresholdP10": 7
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 3.6,
            "accumNorm": 25.5,
            "thresholdP20": 12.5,
            "thresholdP10": 10.1
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 3.6,
            "accumNorm": 26.3,
            "thresholdP20": 12.5,
            "thresholdP10": 10.8
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 3.6,
            "accumNorm": 27.9,
            "thresholdP20": 13.4,
            "thresholdP10": 12.2
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 3.6,
            "accumNorm": 28.8,
            "thresholdP20": 15.2,
            "thresholdP10": 12
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.1,
            "accumObs": 3.7,
            "accumNorm": 28.8,
            "thresholdP20": 14.9,
            "thresholdP10": 11.8
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 3.7,
            "accumNorm": 28.9,
            "thresholdP20": 15.7,
            "thresholdP10": 12
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 3.7,
            "accumNorm": 28.6,
            "thresholdP20": 15.2,
            "thresholdP10": 11.9
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 3.7,
            "accumNorm": 28.5,
            "thresholdP20": 15.2,
            "thresholdP10": 12.2
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.2,
            "accumObs": 3.9,
            "accumNorm": 28.9,
            "thresholdP20": 16,
            "thresholdP10": 12
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.3,
            "accumObs": 5.2,
            "accumNorm": 28.9,
            "thresholdP20": 15.3,
            "thresholdP10": 12.3
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 5.6,
            "accumNorm": 29.1,
            "thresholdP20": 15.7,
            "thresholdP10": 13
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 1.3,
            "accumObs": 6.9,
            "accumNorm": 27.1,
            "thresholdP20": 15.8,
            "thresholdP10": 13.7
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 6.6,
            "accumObs": 13.5,
            "accumNorm": 28,
            "thresholdP20": 17.4,
            "thresholdP10": 14.1
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 1.7,
            "accumObs": 15.2,
            "accumNorm": 28.6,
            "thresholdP20": 17.8,
            "thresholdP10": 15.1
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.1,
            "accumObs": 21.3,
            "accumNorm": 30.1,
            "thresholdP20": 19,
            "thresholdP10": 16.2
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.3,
            "accumObs": 23.6,
            "accumNorm": 31,
            "thresholdP20": 20.4,
            "thresholdP10": 17.2
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 6.1,
            "accumObs": 29.7,
            "accumNorm": 34.2,
            "thresholdP20": 20.4,
            "thresholdP10": 17.7
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.3,
            "accumObs": 32,
            "accumNorm": 35.9,
            "thresholdP20": 20.9,
            "thresholdP10": 17.9
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.2,
            "accumObs": 34.2,
            "accumNorm": 36.5,
            "thresholdP20": 21.8,
            "thresholdP10": 18.5
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.1,
            "accumObs": 34.3,
            "accumNorm": 37,
            "thresholdP20": 24.7,
            "thresholdP10": 20.1
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0.3,
            "accumObs": 34.6,
            "accumNorm": 39.1,
            "thresholdP20": 25.2,
            "thresholdP10": 21.9
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.1,
            "accumObs": 35.7,
            "accumNorm": 39.4,
            "thresholdP20": 27.9,
            "thresholdP10": 23.5
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 2.2,
            "accumObs": 37.9,
            "accumNorm": 41.1,
            "thresholdP20": 30.4,
            "thresholdP10": 27.2
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 5.1,
            "accumObs": 43,
            "accumNorm": 42.1,
            "thresholdP20": 33.2,
            "thresholdP10": 29.5
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 5.4,
            "accumObs": 48.4,
            "accumNorm": 41.8,
            "thresholdP20": 33.3,
            "thresholdP10": 29.9
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.7,
            "accumObs": 49.1,
            "accumNorm": 42.2,
            "thresholdP20": 33.3,
            "thresholdP10": 30
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 49.1,
            "accumNorm": 45.7,
            "thresholdP20": 35.6,
            "thresholdP10": 30.1
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 49.1,
            "accumNorm": 48.4,
            "thresholdP20": 36,
            "thresholdP10": 30.7
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 49.5,
            "accumNorm": 48.5,
            "thresholdP20": 35.8,
            "thresholdP10": 31
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.5,
            "accumObs": 50,
            "accumNorm": 49.6,
            "thresholdP20": 37.1,
            "thresholdP10": 31.1
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 50,
            "accumNorm": 52.1,
            "thresholdP20": 38.5,
            "thresholdP10": 31.1
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.3,
            "accumObs": 50.3,
            "accumNorm": 53,
            "thresholdP20": 40.7,
            "thresholdP10": 31.1
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 50.3,
            "accumNorm": 54.2,
            "thresholdP20": 43.8,
            "thresholdP10": 32.6
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.3,
            "accumObs": 50.6,
            "accumNorm": 57.1,
            "thresholdP20": 45.2,
            "thresholdP10": 39.9
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.3,
            "accumObs": 51.9,
            "accumNorm": 57.8,
            "thresholdP20": 48,
            "thresholdP10": 42
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 7.5,
            "accumObs": 59.4,
            "accumNorm": 61.4,
            "thresholdP20": 49,
            "thresholdP10": 43.7
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.1,
            "accumObs": 59.5,
            "accumNorm": 63,
            "thresholdP20": 50.9,
            "thresholdP10": 46.8
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 64.5,
            "thresholdP20": 51.9,
            "thresholdP10": 47.2
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 66.7,
            "thresholdP20": 53.2,
            "thresholdP10": 49.5
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 66.7,
            "thresholdP20": 56.8,
            "thresholdP10": 49.6
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 70,
            "thresholdP20": 59.3,
            "thresholdP10": 49.8
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 70.2,
            "thresholdP20": 60.5,
            "thresholdP10": 54.4
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 72.6,
            "thresholdP20": 60.6,
            "thresholdP10": 56.5
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 73.9,
            "thresholdP20": 61.8,
            "thresholdP10": 57.4
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 59.5,
            "accumNorm": 78.2,
            "thresholdP20": 63.7,
            "thresholdP10": 59.1
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.2,
            "accumObs": 59.7,
            "accumNorm": 79.6,
            "thresholdP20": 65.1,
            "thresholdP10": 59.7
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 59.7,
            "accumNorm": 81.2,
            "thresholdP20": 64.8,
            "thresholdP10": 62.1
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0.7,
            "accumObs": 60.4,
            "accumNorm": 83.7,
            "thresholdP20": 67.8,
            "thresholdP10": 63.4
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 82.4,
            "thresholdP20": 69.4,
            "thresholdP10": 63.4
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 86.1,
            "thresholdP20": 70.8,
            "thresholdP10": 63.4
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 95.5,
            "thresholdP20": 72.8,
            "thresholdP10": 67.9
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 101.5,
            "thresholdP20": 75.4,
            "thresholdP10": 67.2
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 101.8,
            "thresholdP20": 78.9,
            "thresholdP10": 74
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 105.4,
            "thresholdP20": 81.8,
            "thresholdP10": 75.3
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 60.4,
            "accumNorm": 108.7,
            "thresholdP20": 82.5,
            "thresholdP10": 75.2
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.1,
            "accumObs": 61.5,
            "accumNorm": 109.8,
            "thresholdP20": 88.8,
            "thresholdP10": 78.7
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 3.9,
            "accumObs": 65.4,
            "accumNorm": 107.2,
            "thresholdP20": 87.6,
            "thresholdP10": 82.7
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.8,
            "accumObs": 69.2,
            "accumNorm": 116.4,
            "thresholdP20": 89.7,
            "thresholdP10": 85
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "santo_tomas",
          "distrito": "SANTO TOMAS",
          "departamento": "CUSCO",
          "provincia": "CHUMBIVILCAS",
          "lat": -14.4458,
          "lon": -71.9833,
          "altitud_msnm": 3660
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 88.7,
        "normalClimatologicaMm": 131.05,
        "anomaliaPorcentual": -32.3,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 88.7 mm frente a una normal de 131.05 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 102.18,
          "limiteEscasoP20": 103.42,
          "limiteLigBajoP40": 119.28,
          "normalMedianaP50": 131.05,
          "limiteAbundanteP60": 139.96,
          "limiteExcesivoP80": 162.14
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0.1,
            "accumObs": 0.1,
            "accumNorm": 46.5,
            "thresholdP20": 29.8,
            "thresholdP10": 25.5
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0.4,
            "accumObs": 0.5,
            "accumNorm": 46.5,
            "thresholdP20": 29,
            "thresholdP10": 25.2
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0.2,
            "accumObs": 0.7,
            "accumNorm": 45.1,
            "thresholdP20": 28.6,
            "thresholdP10": 24.4
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 43.7,
            "thresholdP20": 28.1,
            "thresholdP10": 24.4
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 41,
            "thresholdP20": 26.3,
            "thresholdP10": 23.3
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 36.5,
            "thresholdP20": 25.9,
            "thresholdP10": 22.1
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0,
            "accumObs": 0.7,
            "accumNorm": 34.1,
            "thresholdP20": 24.1,
            "thresholdP10": 21
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0.5,
            "accumObs": 1.2,
            "accumNorm": 32,
            "thresholdP20": 24.1,
            "thresholdP10": 19.1
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 30.8,
            "thresholdP20": 22.6,
            "thresholdP10": 17.8
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 29.6,
            "thresholdP20": 21.4,
            "thresholdP10": 17.5
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 29.6,
            "thresholdP20": 21.1,
            "thresholdP10": 17
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 29.2,
            "thresholdP20": 20.6,
            "thresholdP10": 16.6
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 29,
            "thresholdP20": 20.6,
            "thresholdP10": 16.6
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 28,
            "thresholdP20": 19.9,
            "thresholdP10": 16
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 27.9,
            "thresholdP20": 20,
            "thresholdP10": 16.3
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 1.2,
            "accumNorm": 27.1,
            "thresholdP20": 20.1,
            "thresholdP10": 16.8
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0.1,
            "accumObs": 1.3,
            "accumNorm": 26.6,
            "thresholdP20": 19.6,
            "thresholdP10": 17
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 4.9,
            "accumObs": 6.2,
            "accumNorm": 26.6,
            "thresholdP20": 19.4,
            "thresholdP10": 16.9
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 4.1,
            "accumObs": 10.3,
            "accumNorm": 27.2,
            "thresholdP20": 18.5,
            "thresholdP10": 17.3
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 1,
            "accumObs": 11.3,
            "accumNorm": 26.8,
            "thresholdP20": 18.8,
            "thresholdP10": 16.7
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0.1,
            "accumObs": 11.4,
            "accumNorm": 26,
            "thresholdP20": 19.2,
            "thresholdP10": 16.1
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 11.4,
            "accumNorm": 27.4,
            "thresholdP20": 19.2,
            "thresholdP10": 16
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 11.4,
            "accumNorm": 26.9,
            "thresholdP20": 18.6,
            "thresholdP10": 15.5
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 11.4,
            "accumNorm": 27.7,
            "thresholdP20": 20.5,
            "thresholdP10": 15.4
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.8,
            "accumObs": 13.2,
            "accumNorm": 30,
            "thresholdP20": 20.5,
            "thresholdP10": 15.5
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 6.1,
            "accumObs": 19.3,
            "accumNorm": 30.6,
            "thresholdP20": 20.5,
            "thresholdP10": 16.6
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 19.3,
            "accumNorm": 31.3,
            "thresholdP20": 21.3,
            "thresholdP10": 16.1
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 19.3,
            "accumNorm": 31.9,
            "thresholdP20": 21.3,
            "thresholdP10": 15.9
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0.2,
            "accumObs": 19.5,
            "accumNorm": 31.8,
            "thresholdP20": 21.3,
            "thresholdP10": 15
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0,
            "accumObs": 19.5,
            "accumNorm": 32.4,
            "thresholdP20": 21.3,
            "thresholdP10": 15
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 2.9,
            "accumObs": 22.4,
            "accumNorm": 33.3,
            "thresholdP20": 19.9,
            "thresholdP10": 15
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.7,
            "accumObs": 23.1,
            "accumNorm": 34.7,
            "thresholdP20": 19.3,
            "thresholdP10": 14.9
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 23.1,
            "accumNorm": 34.7,
            "thresholdP20": 19.7,
            "thresholdP10": 15
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 23.1,
            "accumNorm": 34.7,
            "thresholdP20": 19.7,
            "thresholdP10": 15
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 23.1,
            "accumNorm": 34.7,
            "thresholdP20": 19.9,
            "thresholdP10": 15
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 23.1,
            "accumNorm": 34.7,
            "thresholdP20": 21.9,
            "thresholdP10": 14.8
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.1,
            "accumObs": 23.2,
            "accumNorm": 36.2,
            "thresholdP20": 22.6,
            "thresholdP10": 15.2
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 23.2,
            "accumNorm": 35.8,
            "thresholdP20": 22.9,
            "thresholdP10": 17.4
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 23.2,
            "accumNorm": 35.9,
            "thresholdP20": 23.2,
            "thresholdP10": 17.5
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 23.2,
            "accumNorm": 35.9,
            "thresholdP20": 22.9,
            "thresholdP10": 19.5
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.2,
            "accumObs": 23.4,
            "accumNorm": 35.8,
            "thresholdP20": 23.1,
            "thresholdP10": 19.7
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.3,
            "accumObs": 24.7,
            "accumNorm": 36.6,
            "thresholdP20": 22.9,
            "thresholdP10": 20.1
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.4,
            "accumObs": 25.1,
            "accumNorm": 37.8,
            "thresholdP20": 23.4,
            "thresholdP10": 21.9
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 1.3,
            "accumObs": 26.4,
            "accumNorm": 38.5,
            "thresholdP20": 23.7,
            "thresholdP10": 20.9
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 6.6,
            "accumObs": 33,
            "accumNorm": 38.3,
            "thresholdP20": 26.3,
            "thresholdP10": 20.6
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 1.7,
            "accumObs": 34.7,
            "accumNorm": 38.8,
            "thresholdP20": 24.1,
            "thresholdP10": 20.6
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 6.1,
            "accumObs": 40.8,
            "accumNorm": 40.1,
            "thresholdP20": 26.7,
            "thresholdP10": 22.2
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.3,
            "accumObs": 43.1,
            "accumNorm": 40.1,
            "thresholdP20": 27.4,
            "thresholdP10": 22.2
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 6.1,
            "accumObs": 49.2,
            "accumNorm": 41.3,
            "thresholdP20": 27.4,
            "thresholdP10": 22.9
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 2.3,
            "accumObs": 51.5,
            "accumNorm": 41.5,
            "thresholdP20": 30.3,
            "thresholdP10": 22.9
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.2,
            "accumObs": 53.7,
            "accumNorm": 43.5,
            "thresholdP20": 30.3,
            "thresholdP10": 23.9
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.1,
            "accumObs": 53.8,
            "accumNorm": 45.6,
            "thresholdP20": 33.7,
            "thresholdP10": 27.1
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0.3,
            "accumObs": 54.1,
            "accumNorm": 46.2,
            "thresholdP20": 35.1,
            "thresholdP10": 27.5
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.1,
            "accumObs": 55.2,
            "accumNorm": 45.4,
            "thresholdP20": 36.5,
            "thresholdP10": 29.2
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 2.2,
            "accumObs": 57.4,
            "accumNorm": 47,
            "thresholdP20": 37.6,
            "thresholdP10": 35.8
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 5.1,
            "accumObs": 62.5,
            "accumNorm": 48.2,
            "thresholdP20": 38.8,
            "thresholdP10": 36
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 5.4,
            "accumObs": 67.9,
            "accumNorm": 49.7,
            "thresholdP20": 38.8,
            "thresholdP10": 36
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 0.7,
            "accumObs": 68.6,
            "accumNorm": 50.9,
            "thresholdP20": 40.4,
            "thresholdP10": 36.2
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 68.6,
            "accumNorm": 54.9,
            "thresholdP20": 42.8,
            "thresholdP10": 37.6
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 68.6,
            "accumNorm": 54.9,
            "thresholdP20": 42.4,
            "thresholdP10": 38
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.4,
            "accumObs": 69,
            "accumNorm": 55.8,
            "thresholdP20": 43.5,
            "thresholdP10": 37.1
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.5,
            "accumObs": 69.5,
            "accumNorm": 59.2,
            "thresholdP20": 46.7,
            "thresholdP10": 37.1
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 69.5,
            "accumNorm": 60.8,
            "thresholdP20": 48.8,
            "thresholdP10": 37.8
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.3,
            "accumObs": 69.8,
            "accumNorm": 61.1,
            "thresholdP20": 50.5,
            "thresholdP10": 41.2
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 69.8,
            "accumNorm": 61.9,
            "thresholdP20": 51.7,
            "thresholdP10": 43.3
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.3,
            "accumObs": 70.1,
            "accumNorm": 65.8,
            "thresholdP20": 53,
            "thresholdP10": 45.3
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.3,
            "accumObs": 71.4,
            "accumNorm": 68.2,
            "thresholdP20": 52.5,
            "thresholdP10": 48.2
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 7.5,
            "accumObs": 78.9,
            "accumNorm": 69.1,
            "thresholdP20": 53.9,
            "thresholdP10": 51.8
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.1,
            "accumObs": 79,
            "accumNorm": 69.8,
            "thresholdP20": 55.6,
            "thresholdP10": 52.1
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 74,
            "thresholdP20": 60.5,
            "thresholdP10": 53.1
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 77.2,
            "thresholdP20": 60.8,
            "thresholdP10": 54.8
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 79.7,
            "thresholdP20": 63.5,
            "thresholdP10": 56.1
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 82.1,
            "thresholdP20": 63.8,
            "thresholdP10": 57
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 82.5,
            "thresholdP20": 66,
            "thresholdP10": 57.2
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 86.6,
            "thresholdP20": 67,
            "thresholdP10": 59.8
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 86.5,
            "thresholdP20": 68.6,
            "thresholdP10": 63.7
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 79,
            "accumNorm": 87.4,
            "thresholdP20": 72.1,
            "thresholdP10": 65.1
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.2,
            "accumObs": 79.2,
            "accumNorm": 89.7,
            "thresholdP20": 74.9,
            "thresholdP10": 66
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 79.2,
            "accumNorm": 92.8,
            "thresholdP20": 76.6,
            "thresholdP10": 67.6
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0.7,
            "accumObs": 79.9,
            "accumNorm": 94.6,
            "thresholdP20": 77.3,
            "thresholdP10": 70.5
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 97.8,
            "thresholdP20": 77.4,
            "thresholdP10": 71.9
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 101.7,
            "thresholdP20": 78.3,
            "thresholdP10": 75.5
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 105.8,
            "thresholdP20": 78.7,
            "thresholdP10": 76.4
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 111.5,
            "thresholdP20": 83.7,
            "thresholdP10": 79.3
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 112.1,
            "thresholdP20": 86.4,
            "thresholdP10": 85.2
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 119,
            "thresholdP20": 92,
            "thresholdP10": 89.9
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 79.9,
            "accumNorm": 118.8,
            "thresholdP20": 94.3,
            "thresholdP10": 91.4
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.1,
            "accumObs": 81,
            "accumNorm": 121.6,
            "thresholdP20": 98.4,
            "thresholdP10": 94.1
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 3.9,
            "accumObs": 84.9,
            "accumNorm": 124.9,
            "thresholdP20": 103.7,
            "thresholdP10": 97
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.8,
            "accumObs": 88.7,
            "accumNorm": 131.1,
            "thresholdP20": 103.4,
            "thresholdP10": 102.2
          }
        ]
      }
    }
  },
  "espinar": {
    "info": {
      "id": "espinar",
      "distrito": "ESPINAR",
      "departamento": "CUSCO",
      "provincia": "ESPINAR",
      "ubigeo": "210000",
      "lat": -14.7936,
      "lon": -71.4128,
      "altitud_msnm": 3928,
      "svgX": 318.6,
      "svgY": 315.2
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "espinar",
          "distrito": "ESPINAR",
          "departamento": "CUSCO",
          "provincia": "ESPINAR",
          "lat": -14.7936,
          "lon": -71.4128,
          "altitud_msnm": 3928
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 27.5,
        "normalClimatologicaMm": 93.8,
        "anomaliaPorcentual": -70.7,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 27.5 mm frente a una normal de 93.8 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 64.64,
          "limiteEscasoP20": 77.44,
          "limiteLigBajoP40": 89.64,
          "normalMedianaP50": 93.8,
          "limiteAbundanteP60": 101.4,
          "limiteExcesivoP80": 127.26
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 0.2,
            "accumNorm": 37.6,
            "thresholdP20": 26.1,
            "thresholdP10": 20.9
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 38.6,
            "thresholdP20": 28,
            "thresholdP10": 23.2
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 40,
            "thresholdP20": 28.6,
            "thresholdP10": 23.2
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 41.3,
            "thresholdP20": 29.1,
            "thresholdP10": 22.5
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 0.2,
            "accumNorm": 43.4,
            "thresholdP20": 33.7,
            "thresholdP10": 27.6
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.3,
            "accumObs": 0.5,
            "accumNorm": 46.7,
            "thresholdP20": 36.1,
            "thresholdP10": 27.6
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.3,
            "accumObs": 1.8,
            "accumNorm": 50.1,
            "thresholdP20": 37.7,
            "thresholdP10": 31
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 9.2,
            "accumObs": 11,
            "accumNorm": 51.9,
            "thresholdP20": 37.8,
            "thresholdP10": 32.8
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 53.2,
            "thresholdP20": 37.8,
            "thresholdP10": 30.9
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 56.3,
            "thresholdP20": 40.4,
            "thresholdP10": 29.9
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 59.9,
            "thresholdP20": 42.6,
            "thresholdP10": 33.5
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 63.5,
            "thresholdP20": 43.1,
            "thresholdP10": 36.8
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 64.9,
            "thresholdP20": 42.3,
            "thresholdP10": 36.6
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 63.3,
            "thresholdP20": 44.1,
            "thresholdP10": 39.2
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 64.8,
            "thresholdP20": 47.5,
            "thresholdP10": 39.8
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 65,
            "thresholdP20": 48.4,
            "thresholdP10": 35.6
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 68.3,
            "thresholdP20": 48,
            "thresholdP10": 37
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 73.3,
            "thresholdP20": 46.7,
            "thresholdP10": 36.2
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 74.7,
            "thresholdP20": 43.8,
            "thresholdP10": 38.3
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 80.4,
            "thresholdP20": 44.6,
            "thresholdP10": 38.3
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 81.1,
            "thresholdP20": 44.6,
            "thresholdP10": 38.5
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 78.1,
            "thresholdP20": 47.6,
            "thresholdP10": 42.3
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 77.7,
            "thresholdP20": 51.8,
            "thresholdP10": 45
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 77,
            "thresholdP20": 56.3,
            "thresholdP10": 49.8
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 79.1,
            "thresholdP20": 59.2,
            "thresholdP10": 51.3
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 81.8,
            "thresholdP20": 64.7,
            "thresholdP10": 52.9
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 11,
            "accumNorm": 87.8,
            "thresholdP20": 64.5,
            "thresholdP10": 58.3
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 5.6,
            "accumObs": 16.6,
            "accumNorm": 91.8,
            "thresholdP20": 67.5,
            "thresholdP10": 63.6
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 7.4,
            "accumObs": 24,
            "accumNorm": 94,
            "thresholdP20": 71.8,
            "thresholdP10": 58.3
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.5,
            "accumObs": 27.5,
            "accumNorm": 93.8,
            "thresholdP20": 77.4,
            "thresholdP10": 64.6
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "espinar",
          "distrito": "ESPINAR",
          "departamento": "CUSCO",
          "provincia": "ESPINAR",
          "lat": -14.7936,
          "lon": -71.4128,
          "altitud_msnm": 3928
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 79.9,
        "normalClimatologicaMm": 134.35,
        "anomaliaPorcentual": -40.5,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 79.9 mm frente a una normal de 134.35 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 101.24,
          "limiteEscasoP20": 110.38,
          "limiteLigBajoP40": 118.12,
          "normalMedianaP50": 134.35,
          "limiteAbundanteP60": 148.06,
          "limiteExcesivoP80": 175.3
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 2.7,
            "accumObs": 2.7,
            "accumNorm": 25.1,
            "thresholdP20": 15.1,
            "thresholdP10": 10.1
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.3,
            "accumObs": 3,
            "accumNorm": 26.6,
            "thresholdP20": 15.7,
            "thresholdP10": 9.5
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 26.6,
            "thresholdP20": 15.2,
            "thresholdP10": 11.1
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 26.5,
            "thresholdP20": 16.3,
            "thresholdP10": 11.1
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 28.6,
            "thresholdP20": 16,
            "thresholdP10": 11.2
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 28.2,
            "thresholdP20": 16,
            "thresholdP10": 11.2
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 29.8,
            "thresholdP20": 16,
            "thresholdP10": 10.9
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 30,
            "thresholdP20": 16.2,
            "thresholdP10": 10.7
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 31.6,
            "thresholdP20": 16.3,
            "thresholdP10": 11.7
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 31,
            "thresholdP20": 16.4,
            "thresholdP10": 14
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.1,
            "accumObs": 3.1,
            "accumNorm": 31.5,
            "thresholdP20": 16.5,
            "thresholdP10": 14.3
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.8,
            "accumObs": 3.9,
            "accumNorm": 31.8,
            "thresholdP20": 16.7,
            "thresholdP10": 13.8
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.9,
            "accumObs": 4.8,
            "accumNorm": 32.7,
            "thresholdP20": 19.9,
            "thresholdP10": 14.2
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 4,
            "accumObs": 8.8,
            "accumNorm": 34.9,
            "thresholdP20": 19.8,
            "thresholdP10": 15
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 6.9,
            "accumObs": 15.7,
            "accumNorm": 36.6,
            "thresholdP20": 21.1,
            "thresholdP10": 15.1
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 5.4,
            "accumObs": 21.1,
            "accumNorm": 37.9,
            "thresholdP20": 24.2,
            "thresholdP10": 17.8
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 5.9,
            "accumObs": 27,
            "accumNorm": 38.3,
            "thresholdP20": 25,
            "thresholdP10": 19.5
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3.9,
            "accumObs": 30.9,
            "accumNorm": 39.5,
            "thresholdP20": 26,
            "thresholdP10": 19.9
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 4.6,
            "accumObs": 35.5,
            "accumNorm": 39.5,
            "thresholdP20": 26.9,
            "thresholdP10": 20.7
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.6,
            "accumObs": 37.1,
            "accumNorm": 40.8,
            "thresholdP20": 28.8,
            "thresholdP10": 17.9
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.1,
            "accumObs": 39.2,
            "accumNorm": 41,
            "thresholdP20": 30.1,
            "thresholdP10": 20.7
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.5,
            "accumObs": 39.7,
            "accumNorm": 42.9,
            "thresholdP20": 30.4,
            "thresholdP10": 27
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 39.7,
            "accumNorm": 43.9,
            "thresholdP20": 30.5,
            "thresholdP10": 28.2
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.9,
            "accumObs": 40.6,
            "accumNorm": 45.1,
            "thresholdP20": 31.7,
            "thresholdP10": 27.3
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 2,
            "accumObs": 42.6,
            "accumNorm": 45.9,
            "thresholdP20": 33.6,
            "thresholdP10": 27.3
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.1,
            "accumObs": 44.7,
            "accumNorm": 48.5,
            "thresholdP20": 33.7,
            "thresholdP10": 26.5
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 5.7,
            "accumObs": 50.4,
            "accumNorm": 49.6,
            "thresholdP20": 33.8,
            "thresholdP10": 26
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2,
            "accumObs": 52.4,
            "accumNorm": 50.6,
            "thresholdP20": 34.3,
            "thresholdP10": 26.7
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 52.4,
            "accumNorm": 52.4,
            "thresholdP20": 36.7,
            "thresholdP10": 28
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 52.4,
            "accumNorm": 53.8,
            "thresholdP20": 39,
            "thresholdP10": 28
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 52.6,
            "accumNorm": 54.5,
            "thresholdP20": 39.4,
            "thresholdP10": 29
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 52.6,
            "accumNorm": 55.6,
            "thresholdP20": 41,
            "thresholdP10": 33.9
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 52.6,
            "accumNorm": 58.5,
            "thresholdP20": 43.6,
            "thresholdP10": 36.3
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 52.6,
            "accumNorm": 60.1,
            "thresholdP20": 43.7,
            "thresholdP10": 38.7
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 52.6,
            "accumNorm": 64.5,
            "thresholdP20": 45.5,
            "thresholdP10": 41.1
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.3,
            "accumObs": 52.9,
            "accumNorm": 71.5,
            "thresholdP20": 49.3,
            "thresholdP10": 42.3
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.3,
            "accumObs": 54.2,
            "accumNorm": 71.5,
            "thresholdP20": 50.1,
            "thresholdP10": 42.3
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 9.2,
            "accumObs": 63.4,
            "accumNorm": 72.5,
            "thresholdP20": 51.2,
            "thresholdP10": 48.6
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 74.4,
            "thresholdP20": 55.8,
            "thresholdP10": 48.9
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 74.4,
            "thresholdP20": 58.9,
            "thresholdP10": 49
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 74.6,
            "thresholdP20": 64.5,
            "thresholdP10": 48.7
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 80.3,
            "thresholdP20": 65.6,
            "thresholdP10": 49.2
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 83.5,
            "thresholdP20": 64.7,
            "thresholdP10": 52.1
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 84.6,
            "thresholdP20": 62.6,
            "thresholdP10": 49.8
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 87.2,
            "thresholdP20": 63.4,
            "thresholdP10": 49.7
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 89.4,
            "thresholdP20": 67.7,
            "thresholdP10": 50.5
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 91.2,
            "thresholdP20": 71.4,
            "thresholdP10": 50.5
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 95.7,
            "thresholdP20": 73.1,
            "thresholdP10": 52
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 97.1,
            "thresholdP20": 74,
            "thresholdP10": 54.5
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 99,
            "thresholdP20": 74.8,
            "thresholdP10": 61.8
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 101.2,
            "thresholdP20": 75.3,
            "thresholdP10": 68.9
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 106,
            "thresholdP20": 77.5,
            "thresholdP10": 74.3
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 107.9,
            "thresholdP20": 80.4,
            "thresholdP10": 75.1
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 113.5,
            "thresholdP20": 82.5,
            "thresholdP10": 76.4
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 113.5,
            "thresholdP20": 87.5,
            "thresholdP10": 81.3
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 115.8,
            "thresholdP20": 91.1,
            "thresholdP10": 82.4
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 63.4,
            "accumNorm": 122.3,
            "thresholdP20": 95.5,
            "thresholdP10": 83
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 5.6,
            "accumObs": 69,
            "accumNorm": 127,
            "thresholdP20": 100.4,
            "thresholdP10": 93.3
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 7.4,
            "accumObs": 76.4,
            "accumNorm": 133,
            "thresholdP20": 106,
            "thresholdP10": 99
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.5,
            "accumObs": 79.9,
            "accumNorm": 134.4,
            "thresholdP20": 110.4,
            "thresholdP10": 101.2
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "espinar",
          "distrito": "ESPINAR",
          "departamento": "CUSCO",
          "provincia": "ESPINAR",
          "lat": -14.7936,
          "lon": -71.4128,
          "altitud_msnm": 3928
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 94.4,
        "normalClimatologicaMm": 152.15,
        "anomaliaPorcentual": -38,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 94.4 mm frente a una normal de 152.15 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 109.32,
          "limiteEscasoP20": 117.96,
          "limiteLigBajoP40": 138.76,
          "normalMedianaP50": 152.15,
          "limiteAbundanteP60": 157.76,
          "limiteExcesivoP80": 189.24
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 49.4,
            "thresholdP20": 35,
            "thresholdP10": 33.8
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 48.2,
            "thresholdP20": 32.6,
            "thresholdP10": 30.5
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 48.1,
            "thresholdP20": 31.9,
            "thresholdP10": 29.2
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 47.6,
            "thresholdP20": 32,
            "thresholdP10": 28.1
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 46.5,
            "thresholdP20": 29.8,
            "thresholdP10": 25.9
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 45.2,
            "thresholdP20": 29.6,
            "thresholdP10": 23.1
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.4,
            "accumObs": 0.4,
            "accumNorm": 43.3,
            "thresholdP20": 28.2,
            "thresholdP10": 23
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 42.3,
            "thresholdP20": 27.8,
            "thresholdP10": 22.5
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 42.2,
            "thresholdP20": 24.6,
            "thresholdP10": 22.7
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 39.9,
            "thresholdP20": 24.7,
            "thresholdP10": 21.3
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 40.3,
            "thresholdP20": 24.7,
            "thresholdP10": 21.2
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 39.1,
            "thresholdP20": 24.7,
            "thresholdP10": 21
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 36.8,
            "thresholdP20": 24.7,
            "thresholdP10": 20.8
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 35.5,
            "thresholdP20": 24.7,
            "thresholdP10": 18.7
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 37.3,
            "thresholdP20": 25,
            "thresholdP10": 17.9
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 36.9,
            "thresholdP20": 25,
            "thresholdP10": 19.3
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0.5,
            "accumObs": 0.9,
            "accumNorm": 35.6,
            "thresholdP20": 23.3,
            "thresholdP10": 19.2
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 3.5,
            "accumObs": 4.4,
            "accumNorm": 34.7,
            "thresholdP20": 23.8,
            "thresholdP10": 20.1
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 1.7,
            "accumObs": 6.1,
            "accumNorm": 34.3,
            "thresholdP20": 22.4,
            "thresholdP10": 19
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.6,
            "accumObs": 6.7,
            "accumNorm": 34.3,
            "thresholdP20": 21.8,
            "thresholdP10": 19.6
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 6.7,
            "accumNorm": 35,
            "thresholdP20": 21.6,
            "thresholdP10": 19.6
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 6.7,
            "accumNorm": 35.7,
            "thresholdP20": 21.6,
            "thresholdP10": 19.4
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 6.7,
            "accumNorm": 35.1,
            "thresholdP20": 20,
            "thresholdP10": 18.4
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0,
            "accumObs": 6.7,
            "accumNorm": 33.9,
            "thresholdP20": 21.6,
            "thresholdP10": 17.7
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 1.6,
            "accumObs": 8.3,
            "accumNorm": 33.2,
            "thresholdP20": 22.2,
            "thresholdP10": 17.7
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 4.9,
            "accumObs": 13.2,
            "accumNorm": 33.8,
            "thresholdP20": 22.1,
            "thresholdP10": 18.2
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0.3,
            "accumObs": 13.5,
            "accumNorm": 34.8,
            "thresholdP20": 21.9,
            "thresholdP10": 18.8
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 13.5,
            "accumNorm": 34.9,
            "thresholdP20": 21.2,
            "thresholdP10": 18.8
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0.3,
            "accumObs": 13.8,
            "accumNorm": 34.8,
            "thresholdP20": 21.5,
            "thresholdP10": 18.9
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.7,
            "accumObs": 14.5,
            "accumNorm": 33.1,
            "thresholdP20": 22.1,
            "thresholdP10": 18.9
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 2.7,
            "accumObs": 17.2,
            "accumNorm": 31.6,
            "thresholdP20": 21.5,
            "thresholdP10": 18.3
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 0.3,
            "accumObs": 17.5,
            "accumNorm": 33.8,
            "thresholdP20": 19.6,
            "thresholdP10": 18.8
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 35.1,
            "thresholdP20": 21.7,
            "thresholdP10": 17.9
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 35.9,
            "thresholdP20": 22.9,
            "thresholdP10": 17.7
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 37.6,
            "thresholdP20": 22.9,
            "thresholdP10": 17.6
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 39.1,
            "thresholdP20": 18.3,
            "thresholdP10": 14.3
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 39.8,
            "thresholdP20": 18.3,
            "thresholdP10": 14.1
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 39.5,
            "thresholdP20": 20.1,
            "thresholdP10": 14.3
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 40.7,
            "thresholdP20": 20.1,
            "thresholdP10": 16.9
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0,
            "accumObs": 17.5,
            "accumNorm": 40.7,
            "thresholdP20": 20.2,
            "thresholdP10": 18
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.1,
            "accumObs": 17.6,
            "accumNorm": 41,
            "thresholdP20": 23.2,
            "thresholdP10": 18.2
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 0.8,
            "accumObs": 18.4,
            "accumNorm": 41.3,
            "thresholdP20": 24.4,
            "thresholdP10": 18.4
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.9,
            "accumObs": 19.3,
            "accumNorm": 42.8,
            "thresholdP20": 24.4,
            "thresholdP10": 18.5
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 4,
            "accumObs": 23.3,
            "accumNorm": 45.4,
            "thresholdP20": 24,
            "thresholdP10": 18.6
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 6.9,
            "accumObs": 30.2,
            "accumNorm": 46.4,
            "thresholdP20": 23.4,
            "thresholdP10": 19.9
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 5.4,
            "accumObs": 35.6,
            "accumNorm": 46.7,
            "thresholdP20": 25.7,
            "thresholdP10": 20.6
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 5.9,
            "accumObs": 41.5,
            "accumNorm": 46.4,
            "thresholdP20": 26.2,
            "thresholdP10": 21.7
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 3.9,
            "accumObs": 45.4,
            "accumNorm": 47.2,
            "thresholdP20": 28.3,
            "thresholdP10": 22.9
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 4.6,
            "accumObs": 50,
            "accumNorm": 48.1,
            "thresholdP20": 29.1,
            "thresholdP10": 23.4
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 1.6,
            "accumObs": 51.6,
            "accumNorm": 50.1,
            "thresholdP20": 30.9,
            "thresholdP10": 24.3
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.1,
            "accumObs": 53.7,
            "accumNorm": 51.8,
            "thresholdP20": 31.8,
            "thresholdP10": 27.2
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.5,
            "accumObs": 54.2,
            "accumNorm": 51.4,
            "thresholdP20": 34,
            "thresholdP10": 30.4
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 0,
            "accumObs": 54.2,
            "accumNorm": 55,
            "thresholdP20": 36.4,
            "thresholdP10": 30.6
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 0.9,
            "accumObs": 55.1,
            "accumNorm": 55.5,
            "thresholdP20": 39.5,
            "thresholdP10": 30.7
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 2,
            "accumObs": 57.1,
            "accumNorm": 56.1,
            "thresholdP20": 41.9,
            "thresholdP10": 31.9
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.1,
            "accumObs": 59.2,
            "accumNorm": 56.8,
            "thresholdP20": 42.5,
            "thresholdP10": 33.7
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 5.7,
            "accumObs": 64.9,
            "accumNorm": 58.1,
            "thresholdP20": 43.1,
            "thresholdP10": 33.7
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2,
            "accumObs": 66.9,
            "accumNorm": 61.1,
            "thresholdP20": 42.5,
            "thresholdP10": 33.7
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 66.9,
            "accumNorm": 62.7,
            "thresholdP20": 42.6,
            "thresholdP10": 33.7
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 66.9,
            "accumNorm": 63.9,
            "thresholdP20": 41.2,
            "thresholdP10": 33.6
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.2,
            "accumObs": 67.1,
            "accumNorm": 63.7,
            "thresholdP20": 40.7,
            "thresholdP10": 35
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0,
            "accumObs": 67.1,
            "accumNorm": 67.6,
            "thresholdP20": 44.3,
            "thresholdP10": 39.7
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0,
            "accumObs": 67.1,
            "accumNorm": 70.9,
            "thresholdP20": 46.9,
            "thresholdP10": 40.3
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0,
            "accumObs": 67.1,
            "accumNorm": 73,
            "thresholdP20": 47.4,
            "thresholdP10": 41.3
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 67.1,
            "accumNorm": 73.7,
            "thresholdP20": 49.8,
            "thresholdP10": 43.5
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.3,
            "accumObs": 67.4,
            "accumNorm": 77.4,
            "thresholdP20": 55.4,
            "thresholdP10": 43.5
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 1.3,
            "accumObs": 68.7,
            "accumNorm": 79.3,
            "thresholdP20": 59.4,
            "thresholdP10": 43.5
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 9.2,
            "accumObs": 77.9,
            "accumNorm": 80,
            "thresholdP20": 63.4,
            "thresholdP10": 51
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 82.8,
            "thresholdP20": 64.9,
            "thresholdP10": 49.3
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 85,
            "thresholdP20": 67,
            "thresholdP10": 51.7
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 85.5,
            "thresholdP20": 69.4,
            "thresholdP10": 55.9
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 89.7,
            "thresholdP20": 70.1,
            "thresholdP10": 62.4
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 93.5,
            "thresholdP20": 70.9,
            "thresholdP10": 63.5
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 93.5,
            "thresholdP20": 73,
            "thresholdP10": 64
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 96.5,
            "thresholdP20": 74.6,
            "thresholdP10": 64.5
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 97.2,
            "thresholdP20": 81.5,
            "thresholdP10": 63.9
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 100.7,
            "thresholdP20": 83.6,
            "thresholdP10": 69.3
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 105.6,
            "thresholdP20": 86.7,
            "thresholdP10": 71.4
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 108.1,
            "thresholdP20": 87.9,
            "thresholdP10": 72.3
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 107.7,
            "thresholdP20": 92.2,
            "thresholdP10": 72.3
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 111.5,
            "thresholdP20": 94.5,
            "thresholdP10": 72.8
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 115.9,
            "thresholdP20": 93.6,
            "thresholdP10": 78.3
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 124.2,
            "thresholdP20": 93.9,
            "thresholdP10": 80.2
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 132,
            "thresholdP20": 95.1,
            "thresholdP10": 85.3
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 134.5,
            "thresholdP20": 97.8,
            "thresholdP10": 89.6
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 134.8,
            "thresholdP20": 99.7,
            "thresholdP10": 94.8
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0,
            "accumObs": 77.9,
            "accumNorm": 135.6,
            "thresholdP20": 102.7,
            "thresholdP10": 97.4
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 5.6,
            "accumObs": 83.5,
            "accumNorm": 137.6,
            "thresholdP20": 106.1,
            "thresholdP10": 102.4
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 7.4,
            "accumObs": 90.9,
            "accumNorm": 143.5,
            "thresholdP20": 115.2,
            "thresholdP10": 104
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 3.5,
            "accumObs": 94.4,
            "accumNorm": 152.2,
            "thresholdP20": 118,
            "thresholdP10": 109.3
          }
        ]
      }
    }
  },
  "livitaca": {
    "info": {
      "id": "livitaca",
      "distrito": "LIVITACA",
      "departamento": "CUSCO",
      "provincia": "CHUMBIVILCAS",
      "ubigeo": "210000",
      "lat": -14.3217,
      "lon": -71.6883,
      "altitud_msnm": 3752,
      "svgX": 288.2,
      "svgY": 276
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "livitaca",
          "distrito": "LIVITACA",
          "departamento": "CUSCO",
          "provincia": "CHUMBIVILCAS",
          "lat": -14.3217,
          "lon": -71.6883,
          "altitud_msnm": 3752
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 20.3,
        "normalClimatologicaMm": 89.55,
        "anomaliaPorcentual": -77.3,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 20.3 mm frente a una normal de 89.55 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 68.31,
          "limiteEscasoP20": 76.94,
          "limiteLigBajoP40": 85.9,
          "normalMedianaP50": 89.55,
          "limiteAbundanteP60": 93.66,
          "limiteExcesivoP80": 103.22
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.5,
            "accumObs": 0.5,
            "accumNorm": 37.9,
            "thresholdP20": 26.2,
            "thresholdP10": 24.4
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.6,
            "accumObs": 1.1,
            "accumNorm": 37.9,
            "thresholdP20": 27.7,
            "thresholdP10": 24.7
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.4,
            "accumObs": 1.5,
            "accumNorm": 39.2,
            "thresholdP20": 28.1,
            "thresholdP10": 23.6
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.1,
            "accumObs": 1.6,
            "accumNorm": 41.8,
            "thresholdP20": 30.4,
            "thresholdP10": 25.4
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 1.6,
            "accumNorm": 40.7,
            "thresholdP20": 31.7,
            "thresholdP10": 26.5
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.5,
            "accumObs": 2.1,
            "accumNorm": 41.6,
            "thresholdP20": 33.1,
            "thresholdP10": 30.9
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.7,
            "accumObs": 2.8,
            "accumNorm": 41.8,
            "thresholdP20": 36.5,
            "thresholdP10": 31.4
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 8.3,
            "accumObs": 11.1,
            "accumNorm": 44.9,
            "thresholdP20": 36.3,
            "thresholdP10": 33.2
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.2,
            "accumObs": 11.3,
            "accumNorm": 45.4,
            "thresholdP20": 36.3,
            "thresholdP10": 34.8
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 47.7,
            "thresholdP20": 39.3,
            "thresholdP10": 36.5
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 50.1,
            "thresholdP20": 42.9,
            "thresholdP10": 40.2
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 50.8,
            "thresholdP20": 44.3,
            "thresholdP10": 40.6
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 54.3,
            "thresholdP20": 45,
            "thresholdP10": 41.4
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 57.3,
            "thresholdP20": 46.5,
            "thresholdP10": 43.4
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 57,
            "thresholdP20": 47.3,
            "thresholdP10": 44.4
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 61.1,
            "thresholdP20": 51.1,
            "thresholdP10": 39.3
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 11.3,
            "accumNorm": 61.7,
            "thresholdP20": 50.6,
            "thresholdP10": 39.3
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.4,
            "accumObs": 11.7,
            "accumNorm": 65.9,
            "thresholdP20": 48.3,
            "thresholdP10": 38.6
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0.2,
            "accumObs": 11.9,
            "accumNorm": 67.4,
            "thresholdP20": 50.8,
            "thresholdP10": 43.8
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0.7,
            "accumObs": 12.6,
            "accumNorm": 68,
            "thresholdP20": 50.2,
            "thresholdP10": 43.9
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0.1,
            "accumObs": 12.7,
            "accumNorm": 72.8,
            "thresholdP20": 45.5,
            "thresholdP10": 44.1
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 74.1,
            "thresholdP20": 47.6,
            "thresholdP10": 45.5
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 12.7,
            "accumNorm": 77.4,
            "thresholdP20": 52.1,
            "thresholdP10": 47.9
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.2,
            "accumObs": 12.9,
            "accumNorm": 78.5,
            "thresholdP20": 52.6,
            "thresholdP10": 48
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 1.1,
            "accumObs": 14,
            "accumNorm": 78.3,
            "thresholdP20": 54.7,
            "thresholdP10": 52.3
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.3,
            "accumObs": 14.3,
            "accumNorm": 83.6,
            "thresholdP20": 60.5,
            "thresholdP10": 56.6
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.1,
            "accumObs": 14.4,
            "accumNorm": 85.3,
            "thresholdP20": 63.9,
            "thresholdP10": 56.9
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.1,
            "accumObs": 15.5,
            "accumNorm": 87.7,
            "thresholdP20": 69.1,
            "thresholdP10": 57.2
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.2,
            "accumObs": 17.7,
            "accumNorm": 90.4,
            "thresholdP20": 73.1,
            "thresholdP10": 60.9
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.6,
            "accumObs": 20.3,
            "accumNorm": 89.6,
            "thresholdP20": 76.9,
            "thresholdP10": 68.3
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "livitaca",
          "distrito": "LIVITACA",
          "departamento": "CUSCO",
          "provincia": "CHUMBIVILCAS",
          "lat": -14.3217,
          "lon": -71.6883,
          "altitud_msnm": 3752
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 77.8,
        "normalClimatologicaMm": 119.05,
        "anomaliaPorcentual": -34.6,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 60 días llovió críticamente menos de lo habitual (acumulado de 77.8 mm frente a una normal de 119.05 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 94.03,
          "limiteEscasoP20": 104.06,
          "limiteLigBajoP40": 116.56,
          "normalMedianaP50": 119.05,
          "limiteAbundanteP60": 129.62,
          "limiteExcesivoP80": 151.54
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 3.5,
            "accumObs": 3.5,
            "accumNorm": 27.3,
            "thresholdP20": 16.2,
            "thresholdP10": 12.6
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 1.4,
            "accumObs": 4.9,
            "accumNorm": 29.2,
            "thresholdP20": 16.8,
            "thresholdP10": 12.6
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 4.9,
            "accumNorm": 29.2,
            "thresholdP20": 16.5,
            "thresholdP10": 12.5
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 4.9,
            "accumNorm": 29.2,
            "thresholdP20": 16.7,
            "thresholdP10": 11.8
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0.2,
            "accumObs": 5.1,
            "accumNorm": 29.1,
            "thresholdP20": 15.9,
            "thresholdP10": 13.4
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.2,
            "accumObs": 5.3,
            "accumNorm": 30.6,
            "thresholdP20": 17,
            "thresholdP10": 14.8
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.3,
            "accumObs": 5.6,
            "accumNorm": 31.3,
            "thresholdP20": 17.4,
            "thresholdP10": 14.9
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 1,
            "accumObs": 6.6,
            "accumNorm": 31.7,
            "thresholdP20": 17.7,
            "thresholdP10": 15.3
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 6.6,
            "accumNorm": 32.4,
            "thresholdP20": 18.2,
            "thresholdP10": 15.9
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0.4,
            "accumObs": 7,
            "accumNorm": 30.1,
            "thresholdP20": 18.2,
            "thresholdP10": 16.1
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.3,
            "accumObs": 7.3,
            "accumNorm": 30.3,
            "thresholdP20": 19.4,
            "thresholdP10": 16
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.4,
            "accumObs": 8.7,
            "accumNorm": 30.2,
            "thresholdP20": 20.1,
            "thresholdP10": 16
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.3,
            "accumObs": 9,
            "accumNorm": 32,
            "thresholdP20": 20.4,
            "thresholdP10": 17.8
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 4.8,
            "accumObs": 13.8,
            "accumNorm": 36.1,
            "thresholdP20": 20.4,
            "thresholdP10": 17.4
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 6.7,
            "accumObs": 20.5,
            "accumNorm": 35.7,
            "thresholdP20": 21.5,
            "thresholdP10": 16.3
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 2.2,
            "accumObs": 22.7,
            "accumNorm": 35.6,
            "thresholdP20": 21.5,
            "thresholdP10": 17.3
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 3,
            "accumObs": 25.7,
            "accumNorm": 35.3,
            "thresholdP20": 22.4,
            "thresholdP10": 19.5
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.4,
            "accumObs": 28.1,
            "accumNorm": 35.8,
            "thresholdP20": 24.5,
            "thresholdP10": 21.2
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.3,
            "accumObs": 31.4,
            "accumNorm": 36.4,
            "thresholdP20": 25.6,
            "thresholdP10": 21.5
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 6.2,
            "accumObs": 37.6,
            "accumNorm": 37.2,
            "thresholdP20": 27.2,
            "thresholdP10": 21.8
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.7,
            "accumObs": 40.3,
            "accumNorm": 38.9,
            "thresholdP20": 27.7,
            "thresholdP10": 23.3
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.5,
            "accumObs": 40.8,
            "accumNorm": 40,
            "thresholdP20": 29.6,
            "thresholdP10": 25.1
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1,
            "accumObs": 41.8,
            "accumNorm": 42.3,
            "thresholdP20": 30.5,
            "thresholdP10": 25.2
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.5,
            "accumObs": 43.3,
            "accumNorm": 42.8,
            "thresholdP20": 32,
            "thresholdP10": 27.1
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 2.2,
            "accumObs": 45.5,
            "accumNorm": 44.5,
            "thresholdP20": 34.5,
            "thresholdP10": 28.1
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.7,
            "accumObs": 48.2,
            "accumNorm": 45.8,
            "thresholdP20": 34.6,
            "thresholdP10": 28.3
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 8.3,
            "accumObs": 56.5,
            "accumNorm": 45.2,
            "thresholdP20": 35.9,
            "thresholdP10": 29.9
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1,
            "accumObs": 57.5,
            "accumNorm": 46.2,
            "thresholdP20": 37,
            "thresholdP10": 30.5
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 57.5,
            "accumNorm": 47.4,
            "thresholdP20": 38.3,
            "thresholdP10": 31
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 57.5,
            "accumNorm": 48.4,
            "thresholdP20": 39.4,
            "thresholdP10": 31.9
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.5,
            "accumObs": 58,
            "accumNorm": 50.4,
            "thresholdP20": 40.9,
            "thresholdP10": 34.7
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.6,
            "accumObs": 58.6,
            "accumNorm": 51.7,
            "thresholdP20": 41.6,
            "thresholdP10": 35.8
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.4,
            "accumObs": 59,
            "accumNorm": 56.3,
            "thresholdP20": 42.9,
            "thresholdP10": 39.7
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.1,
            "accumObs": 59.1,
            "accumNorm": 57.2,
            "thresholdP20": 45.6,
            "thresholdP10": 39.1
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 59.1,
            "accumNorm": 57.2,
            "thresholdP20": 47.3,
            "thresholdP10": 39
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.5,
            "accumObs": 59.6,
            "accumNorm": 59.6,
            "thresholdP20": 50.1,
            "thresholdP10": 43.3
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.7,
            "accumObs": 60.3,
            "accumNorm": 61.7,
            "thresholdP20": 51.3,
            "thresholdP10": 46.6
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 8.3,
            "accumObs": 68.6,
            "accumNorm": 64.9,
            "thresholdP20": 52.4,
            "thresholdP10": 46.8
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.2,
            "accumObs": 68.8,
            "accumNorm": 66.9,
            "thresholdP20": 53.7,
            "thresholdP10": 47.7
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 68.8,
            "thresholdP20": 53.2,
            "thresholdP10": 50.3
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 72,
            "thresholdP20": 55.1,
            "thresholdP10": 50.8
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 75.7,
            "thresholdP20": 58.7,
            "thresholdP10": 51.8
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 78.7,
            "thresholdP20": 63.5,
            "thresholdP10": 53.4
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 79.5,
            "thresholdP20": 65.6,
            "thresholdP10": 56.3
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 80.4,
            "thresholdP20": 66.8,
            "thresholdP10": 57.4
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 83.2,
            "thresholdP20": 68.2,
            "thresholdP10": 58.6
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 68.8,
            "accumNorm": 86.1,
            "thresholdP20": 70.8,
            "thresholdP10": 59.4
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.4,
            "accumObs": 69.2,
            "accumNorm": 88.2,
            "thresholdP20": 72.9,
            "thresholdP10": 59.6
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0.2,
            "accumObs": 69.4,
            "accumNorm": 92.7,
            "thresholdP20": 74,
            "thresholdP10": 65.3
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0.7,
            "accumObs": 70.1,
            "accumNorm": 96.8,
            "thresholdP20": 73.5,
            "thresholdP10": 65.5
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0.1,
            "accumObs": 70.2,
            "accumNorm": 100.3,
            "thresholdP20": 73.8,
            "thresholdP10": 66
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 70.2,
            "accumNorm": 105.4,
            "thresholdP20": 73.8,
            "thresholdP10": 70.8
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 70.2,
            "accumNorm": 105.4,
            "thresholdP20": 76,
            "thresholdP10": 72.1
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.2,
            "accumObs": 70.4,
            "accumNorm": 109.8,
            "thresholdP20": 77.5,
            "thresholdP10": 74.1
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 1.1,
            "accumObs": 71.5,
            "accumNorm": 112.1,
            "thresholdP20": 82.8,
            "thresholdP10": 76.1
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.3,
            "accumObs": 71.8,
            "accumNorm": 117.6,
            "thresholdP20": 88.2,
            "thresholdP10": 81.6
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.1,
            "accumObs": 71.9,
            "accumNorm": 114.8,
            "thresholdP20": 94.2,
            "thresholdP10": 83.7
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.1,
            "accumObs": 73,
            "accumNorm": 114.8,
            "thresholdP20": 99.9,
            "thresholdP10": 87.8
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.2,
            "accumObs": 75.2,
            "accumNorm": 114.6,
            "thresholdP20": 103,
            "thresholdP10": 90.8
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.6,
            "accumObs": 77.8,
            "accumNorm": 119.1,
            "thresholdP20": 104.1,
            "thresholdP10": 94
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "livitaca",
          "distrito": "LIVITACA",
          "departamento": "CUSCO",
          "provincia": "CHUMBIVILCAS",
          "lat": -14.3217,
          "lon": -71.6883,
          "altitud_msnm": 3752
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 101.9,
        "normalClimatologicaMm": 139.65,
        "anomaliaPorcentual": -27,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 90 días llovió críticamente menos de lo habitual (acumulado de 101.9 mm frente a una normal de 139.65 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 109.56,
          "limiteEscasoP20": 117.24,
          "limiteLigBajoP40": 129.7,
          "normalMedianaP50": 139.65,
          "limiteAbundanteP60": 146.32,
          "limiteExcesivoP80": 173.6
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0,
            "accumObs": 0,
            "accumNorm": 51.5,
            "thresholdP20": 37.1,
            "thresholdP10": 26.4
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 0.4,
            "accumObs": 0.4,
            "accumNorm": 50.2,
            "thresholdP20": 36.7,
            "thresholdP10": 25.9
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 49.4,
            "thresholdP20": 36.6,
            "thresholdP10": 25.5
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 47.3,
            "thresholdP20": 35.9,
            "thresholdP10": 25.5
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 47,
            "thresholdP20": 31.5,
            "thresholdP10": 25.2
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 0.4,
            "accumNorm": 46.2,
            "thresholdP20": 31.3,
            "thresholdP10": 24.9
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.1,
            "accumObs": 0.5,
            "accumNorm": 44,
            "thresholdP20": 29.9,
            "thresholdP10": 22.7
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0.1,
            "accumObs": 0.6,
            "accumNorm": 40.7,
            "thresholdP20": 28.3,
            "thresholdP10": 22.7
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 38.3,
            "thresholdP20": 27.2,
            "thresholdP10": 21.2
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 35.6,
            "thresholdP20": 27,
            "thresholdP10": 18.8
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 35.4,
            "thresholdP20": 27,
            "thresholdP10": 18.8
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 35.2,
            "thresholdP20": 26.6,
            "thresholdP10": 18.6
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 34.5,
            "thresholdP20": 26.5,
            "thresholdP10": 16.9
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 33.5,
            "thresholdP20": 26,
            "thresholdP10": 16.1
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 32.6,
            "thresholdP20": 25.7,
            "thresholdP10": 16.3
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 32.2,
            "thresholdP20": 26.7,
            "thresholdP10": 16.6
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 0,
            "accumObs": 0.6,
            "accumNorm": 32.4,
            "thresholdP20": 25.5,
            "thresholdP10": 17.3
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 5.8,
            "accumObs": 6.4,
            "accumNorm": 32.4,
            "thresholdP20": 25.6,
            "thresholdP10": 16.9
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 4.8,
            "accumObs": 11.2,
            "accumNorm": 33.7,
            "thresholdP20": 25.2,
            "thresholdP10": 18.5
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 0.9,
            "accumObs": 12.1,
            "accumNorm": 34.1,
            "thresholdP20": 24.4,
            "thresholdP10": 19.2
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0.1,
            "accumObs": 12.2,
            "accumNorm": 33.2,
            "thresholdP20": 25.1,
            "thresholdP10": 19.2
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 12.2,
            "accumNorm": 33.4,
            "thresholdP20": 24.4,
            "thresholdP10": 19.2
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 12.2,
            "accumNorm": 33.1,
            "thresholdP20": 24.9,
            "thresholdP10": 19.6
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0.2,
            "accumObs": 12.4,
            "accumNorm": 33,
            "thresholdP20": 25.2,
            "thresholdP10": 19.7
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 4,
            "accumObs": 16.4,
            "accumNorm": 33.3,
            "thresholdP20": 25.9,
            "thresholdP10": 19.4
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 7.2,
            "accumObs": 23.6,
            "accumNorm": 34.4,
            "thresholdP20": 26.2,
            "thresholdP10": 19.3
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 23.6,
            "accumNorm": 35.6,
            "thresholdP20": 24.4,
            "thresholdP10": 19.8
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0,
            "accumObs": 23.6,
            "accumNorm": 35.5,
            "thresholdP20": 25.1,
            "thresholdP10": 19.7
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0,
            "accumObs": 23.6,
            "accumNorm": 35.9,
            "thresholdP20": 25.7,
            "thresholdP10": 19.7
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 0.5,
            "accumObs": 24.1,
            "accumNorm": 35.6,
            "thresholdP20": 25.5,
            "thresholdP10": 20.1
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 3.5,
            "accumObs": 27.6,
            "accumNorm": 36.7,
            "thresholdP20": 24.2,
            "thresholdP10": 20.1
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 1.4,
            "accumObs": 29,
            "accumNorm": 36.1,
            "thresholdP20": 23.8,
            "thresholdP10": 19.9
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 29,
            "accumNorm": 36.6,
            "thresholdP20": 23.8,
            "thresholdP10": 16.9
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0,
            "accumObs": 29,
            "accumNorm": 36.9,
            "thresholdP20": 23.9,
            "thresholdP10": 16.5
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0.2,
            "accumObs": 29.2,
            "accumNorm": 37.4,
            "thresholdP20": 23.9,
            "thresholdP10": 19.4
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.2,
            "accumObs": 29.4,
            "accumNorm": 39,
            "thresholdP20": 24.1,
            "thresholdP10": 20.4
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.3,
            "accumObs": 29.7,
            "accumNorm": 39.5,
            "thresholdP20": 24.5,
            "thresholdP10": 20.3
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 1,
            "accumObs": 30.7,
            "accumNorm": 39.8,
            "thresholdP20": 24.7,
            "thresholdP10": 20.5
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 30.7,
            "accumNorm": 40.8,
            "thresholdP20": 24.7,
            "thresholdP10": 20.7
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 0.4,
            "accumObs": 31.1,
            "accumNorm": 40.4,
            "thresholdP20": 24.6,
            "thresholdP10": 23
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 0.3,
            "accumObs": 31.4,
            "accumNorm": 40.3,
            "thresholdP20": 26.2,
            "thresholdP10": 23.6
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.4,
            "accumObs": 32.8,
            "accumNorm": 42.1,
            "thresholdP20": 29.2,
            "thresholdP10": 23.5
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 0.3,
            "accumObs": 33.1,
            "accumNorm": 45,
            "thresholdP20": 31.5,
            "thresholdP10": 24.5
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 4.8,
            "accumObs": 37.9,
            "accumNorm": 46.4,
            "thresholdP20": 30.8,
            "thresholdP10": 25.2
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 6.7,
            "accumObs": 44.6,
            "accumNorm": 45.5,
            "thresholdP20": 29.8,
            "thresholdP10": 26
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 2.2,
            "accumObs": 46.8,
            "accumNorm": 46.3,
            "thresholdP20": 28.8,
            "thresholdP10": 27.1
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 3,
            "accumObs": 49.8,
            "accumNorm": 45.5,
            "thresholdP20": 29.5,
            "thresholdP10": 27.4
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 2.4,
            "accumObs": 52.2,
            "accumNorm": 45.7,
            "thresholdP20": 32.9,
            "thresholdP10": 26.4
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.3,
            "accumObs": 55.5,
            "accumNorm": 48.5,
            "thresholdP20": 33.4,
            "thresholdP10": 27.9
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 6.2,
            "accumObs": 61.7,
            "accumNorm": 49,
            "thresholdP20": 34.3,
            "thresholdP10": 29
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.7,
            "accumObs": 64.4,
            "accumNorm": 49.2,
            "thresholdP20": 35.6,
            "thresholdP10": 30.5
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 0.5,
            "accumObs": 64.9,
            "accumNorm": 49.7,
            "thresholdP20": 37.1,
            "thresholdP10": 31.3
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1,
            "accumObs": 65.9,
            "accumNorm": 49.7,
            "thresholdP20": 37.4,
            "thresholdP10": 32.8
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.5,
            "accumObs": 67.4,
            "accumNorm": 52.4,
            "thresholdP20": 37.4,
            "thresholdP10": 34
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 2.2,
            "accumObs": 69.6,
            "accumNorm": 52.4,
            "thresholdP20": 40.3,
            "thresholdP10": 37.6
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 2.7,
            "accumObs": 72.3,
            "accumNorm": 53.3,
            "thresholdP20": 40.8,
            "thresholdP10": 37.8
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 8.3,
            "accumObs": 80.6,
            "accumNorm": 54.4,
            "thresholdP20": 45.3,
            "thresholdP10": 40.2
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 1,
            "accumObs": 81.6,
            "accumNorm": 57,
            "thresholdP20": 47.4,
            "thresholdP10": 40.5
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 81.6,
            "accumNorm": 58.2,
            "thresholdP20": 49.8,
            "thresholdP10": 40.6
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0,
            "accumObs": 81.6,
            "accumNorm": 60,
            "thresholdP20": 49.5,
            "thresholdP10": 40.4
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 0.5,
            "accumObs": 82.1,
            "accumNorm": 63,
            "thresholdP20": 48.6,
            "thresholdP10": 44.5
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.6,
            "accumObs": 82.7,
            "accumNorm": 66.4,
            "thresholdP20": 48.9,
            "thresholdP10": 45.2
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 0.4,
            "accumObs": 83.1,
            "accumNorm": 70.2,
            "thresholdP20": 51,
            "thresholdP10": 47.4
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.1,
            "accumObs": 83.2,
            "accumNorm": 71.3,
            "thresholdP20": 53.3,
            "thresholdP10": 49.7
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 83.2,
            "accumNorm": 73.1,
            "thresholdP20": 54.2,
            "thresholdP10": 50.1
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 0.5,
            "accumObs": 83.7,
            "accumNorm": 78.1,
            "thresholdP20": 57.1,
            "thresholdP10": 50.6
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.7,
            "accumObs": 84.4,
            "accumNorm": 78.9,
            "thresholdP20": 57.7,
            "thresholdP10": 51.5
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 8.3,
            "accumObs": 92.7,
            "accumNorm": 80,
            "thresholdP20": 57.8,
            "thresholdP10": 54.3
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 0.2,
            "accumObs": 92.9,
            "accumNorm": 83,
            "thresholdP20": 59.4,
            "thresholdP10": 55.9
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 82.6,
            "thresholdP20": 61.2,
            "thresholdP10": 58.3
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 85,
            "thresholdP20": 66.7,
            "thresholdP10": 60.7
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 85.3,
            "thresholdP20": 67.6,
            "thresholdP10": 61
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 86.5,
            "thresholdP20": 74.3,
            "thresholdP10": 61.3
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 87.6,
            "thresholdP20": 77.1,
            "thresholdP10": 61.9
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 90.4,
            "thresholdP20": 76.9,
            "thresholdP10": 66.7
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 93.4,
            "thresholdP20": 77.4,
            "thresholdP10": 72.6
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0,
            "accumObs": 92.9,
            "accumNorm": 96.9,
            "thresholdP20": 79.4,
            "thresholdP10": 75.6
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.4,
            "accumObs": 93.3,
            "accumNorm": 100.2,
            "thresholdP20": 82,
            "thresholdP10": 75.7
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0.2,
            "accumObs": 93.5,
            "accumNorm": 103.9,
            "thresholdP20": 82.3,
            "thresholdP10": 76.4
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 0.7,
            "accumObs": 94.2,
            "accumNorm": 108.7,
            "thresholdP20": 82.4,
            "thresholdP10": 76
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0.1,
            "accumObs": 94.3,
            "accumNorm": 112,
            "thresholdP20": 82.6,
            "thresholdP10": 76.5
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0,
            "accumObs": 94.3,
            "accumNorm": 114.5,
            "thresholdP20": 85,
            "thresholdP10": 76.7
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0,
            "accumObs": 94.3,
            "accumNorm": 117.3,
            "thresholdP20": 86.2,
            "thresholdP10": 77.9
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.2,
            "accumObs": 94.5,
            "accumNorm": 122.8,
            "thresholdP20": 91,
            "thresholdP10": 81.3
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 1.1,
            "accumObs": 95.6,
            "accumNorm": 125.4,
            "thresholdP20": 91.8,
            "thresholdP10": 88.1
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.3,
            "accumObs": 95.9,
            "accumNorm": 131,
            "thresholdP20": 100.4,
            "thresholdP10": 91.9
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 0.1,
            "accumObs": 96,
            "accumNorm": 132.7,
            "thresholdP20": 105,
            "thresholdP10": 92.4
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.1,
            "accumObs": 97.1,
            "accumNorm": 135.2,
            "thresholdP20": 109.1,
            "thresholdP10": 95.5
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 2.2,
            "accumObs": 99.3,
            "accumNorm": 137.2,
            "thresholdP20": 112.5,
            "thresholdP10": 105.4
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.6,
            "accumObs": 101.9,
            "accumNorm": 139.7,
            "thresholdP20": 117.2,
            "thresholdP10": 109.6
          }
        ]
      }
    }
  },
  "ocongate": {
    "info": {
      "id": "ocongate",
      "distrito": "OCONGATE",
      "departamento": "CUSCO",
      "provincia": "QUISPICANCHI",
      "ubigeo": "210000",
      "lat": -13.6267,
      "lon": -71.3856,
      "altitud_msnm": 3533,
      "svgX": 321.6,
      "svgY": 218.2
    },
    "windows": {
      "30": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "ocongate",
          "distrito": "OCONGATE",
          "departamento": "CUSCO",
          "provincia": "QUISPICANCHI",
          "lat": -13.6267,
          "lon": -71.3856,
          "altitud_msnm": 3533
        },
        "ventanaDias": 30,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 31.7,
        "normalClimatologicaMm": 79.95,
        "anomaliaPorcentual": -60.4,
        "clasificacion": {
          "codigo": "CRITICAMENTE_ESCASA",
          "etiquetaAmigable": "Lluvia Críticamente Escasa",
          "colorHex": "#dc2626",
          "bgHex": "#fee2e2",
          "borderHex": "#fca5a5",
          "nivelAlerta": 1,
          "diagnostico": "En los últimos 30 días llovió críticamente menos de lo habitual (acumulado de 31.7 mm frente a una normal de 79.95 mm).",
          "recomendacionAccion": "Priorizar visita de campo para verificar condición hídrica en parcela."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 55.41,
          "limiteEscasoP20": 63.94,
          "limiteLigBajoP40": 75,
          "normalMedianaP50": 79.95,
          "limiteAbundanteP60": 82.62,
          "limiteExcesivoP80": 94.34
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 30,
          "diasRequeridos": 30,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 1.4,
            "accumObs": 1.4,
            "accumNorm": 49.5,
            "thresholdP20": 33.4,
            "thresholdP10": 28.7
          },
          {
            "day": 2,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.9,
            "accumObs": 2.3,
            "accumNorm": 48.9,
            "thresholdP20": 33.6,
            "thresholdP10": 27.8
          },
          {
            "day": 3,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 2.1,
            "accumObs": 4.4,
            "accumNorm": 48.8,
            "thresholdP20": 34.1,
            "thresholdP10": 28
          },
          {
            "day": 4,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.6,
            "accumObs": 5,
            "accumNorm": 48.1,
            "thresholdP20": 35.1,
            "thresholdP10": 30.7
          },
          {
            "day": 5,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 5,
            "accumNorm": 47.9,
            "thresholdP20": 38.4,
            "thresholdP10": 31
          },
          {
            "day": 6,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.7,
            "accumObs": 6.7,
            "accumNorm": 48.5,
            "thresholdP20": 37.9,
            "thresholdP10": 29.1
          },
          {
            "day": 7,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 7.6,
            "accumNorm": 48.6,
            "thresholdP20": 38.1,
            "thresholdP10": 32.3
          },
          {
            "day": 8,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.5,
            "accumObs": 13.1,
            "accumNorm": 49.5,
            "thresholdP20": 38.7,
            "thresholdP10": 33.7
          },
          {
            "day": 9,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.8,
            "accumObs": 14.9,
            "accumNorm": 51.8,
            "thresholdP20": 39.9,
            "thresholdP10": 34
          },
          {
            "day": 10,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 14.9,
            "accumNorm": 53,
            "thresholdP20": 41.1,
            "thresholdP10": 34
          },
          {
            "day": 11,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 14.9,
            "accumNorm": 54.1,
            "thresholdP20": 42.5,
            "thresholdP10": 34.8
          },
          {
            "day": 12,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 14.9,
            "accumNorm": 53.6,
            "thresholdP20": 44.1,
            "thresholdP10": 33.8
          },
          {
            "day": 13,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 14.9,
            "accumNorm": 55.1,
            "thresholdP20": 43.5,
            "thresholdP10": 34.9
          },
          {
            "day": 14,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 14.9,
            "accumNorm": 57.5,
            "thresholdP20": 47.9,
            "thresholdP10": 37.6
          },
          {
            "day": 15,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 14.9,
            "accumNorm": 58.9,
            "thresholdP20": 49.4,
            "thresholdP10": 37.7
          },
          {
            "day": 16,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.2,
            "accumObs": 15.1,
            "accumNorm": 62.7,
            "thresholdP20": 50.5,
            "thresholdP10": 35.4
          },
          {
            "day": 17,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.9,
            "accumObs": 16,
            "accumNorm": 64.6,
            "thresholdP20": 52.1,
            "thresholdP10": 37.3
          },
          {
            "day": 18,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.6,
            "accumObs": 16.6,
            "accumNorm": 65.5,
            "thresholdP20": 51.6,
            "thresholdP10": 37.7
          },
          {
            "day": 19,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0.7,
            "accumObs": 17.3,
            "accumNorm": 68.5,
            "thresholdP20": 52.4,
            "thresholdP10": 41.9
          },
          {
            "day": 20,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 1,
            "accumObs": 18.3,
            "accumNorm": 68.6,
            "thresholdP20": 52.7,
            "thresholdP10": 41.9
          },
          {
            "day": 21,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0.3,
            "accumObs": 18.6,
            "accumNorm": 69.7,
            "thresholdP20": 53.6,
            "thresholdP10": 42.9
          },
          {
            "day": 22,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.1,
            "accumObs": 18.7,
            "accumNorm": 70.1,
            "thresholdP20": 53.1,
            "thresholdP10": 46.9
          },
          {
            "day": 23,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0.2,
            "accumObs": 18.9,
            "accumNorm": 70.8,
            "thresholdP20": 54,
            "thresholdP10": 48.2
          },
          {
            "day": 24,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.5,
            "accumObs": 19.4,
            "accumNorm": 71.4,
            "thresholdP20": 58.9,
            "thresholdP10": 47.5
          },
          {
            "day": 25,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 5.1,
            "accumObs": 24.5,
            "accumNorm": 72.3,
            "thresholdP20": 58.3,
            "thresholdP10": 48.6
          },
          {
            "day": 26,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.4,
            "accumObs": 24.9,
            "accumNorm": 73.5,
            "thresholdP20": 57.9,
            "thresholdP10": 49.7
          },
          {
            "day": 27,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 1.5,
            "accumObs": 26.4,
            "accumNorm": 76.2,
            "thresholdP20": 59.1,
            "thresholdP10": 50.6
          },
          {
            "day": 28,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.4,
            "accumObs": 27.8,
            "accumNorm": 76.1,
            "thresholdP20": 60.4,
            "thresholdP10": 52.1
          },
          {
            "day": 29,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 1.8,
            "accumObs": 29.6,
            "accumNorm": 75.5,
            "thresholdP20": 62,
            "thresholdP10": 53.6
          },
          {
            "day": 30,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.1,
            "accumObs": 31.7,
            "accumNorm": 80,
            "thresholdP20": 63.9,
            "thresholdP10": 55.4
          }
        ]
      },
      "60": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "ocongate",
          "distrito": "OCONGATE",
          "departamento": "CUSCO",
          "provincia": "QUISPICANCHI",
          "lat": -13.6267,
          "lon": -71.3856,
          "altitud_msnm": 3533
        },
        "ventanaDias": 60,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 101.1,
        "normalClimatologicaMm": 129.15,
        "anomaliaPorcentual": -21.7,
        "clasificacion": {
          "codigo": "ESCASA",
          "etiquetaAmigable": "Lluvia Escasa",
          "colorHex": "#ea580c",
          "bgHex": "#ffedd5",
          "borderHex": "#fdba74",
          "nivelAlerta": 2,
          "diagnostico": "En los últimos 60 días se registró una lluvia escasa (-21.7% por debajo de la normal).",
          "recomendacionAccion": "Monitorear la zona y consultar con clientes o líderes locales."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 95.79,
          "limiteEscasoP20": 109.14,
          "limiteLigBajoP40": 116.84,
          "normalMedianaP50": 129.15,
          "limiteAbundanteP60": 134.2,
          "limiteExcesivoP80": 141.08
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 60,
          "diasRequeridos": 60,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 6,
            "accumObs": 6,
            "accumNorm": 49,
            "thresholdP20": 36.1,
            "thresholdP10": 30.2
          },
          {
            "day": 2,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 9.1,
            "accumObs": 15.1,
            "accumNorm": 49.6,
            "thresholdP20": 37.1,
            "thresholdP10": 29.8
          },
          {
            "day": 3,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 15.1,
            "accumNorm": 52.4,
            "thresholdP20": 37.7,
            "thresholdP10": 29.7
          },
          {
            "day": 4,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0.1,
            "accumObs": 15.2,
            "accumNorm": 53.3,
            "thresholdP20": 36.8,
            "thresholdP10": 29
          },
          {
            "day": 5,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 15.2,
            "accumNorm": 50.5,
            "thresholdP20": 37.3,
            "thresholdP10": 29.2
          },
          {
            "day": 6,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.6,
            "accumObs": 15.8,
            "accumNorm": 51.6,
            "thresholdP20": 38.1,
            "thresholdP10": 28.6
          },
          {
            "day": 7,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.5,
            "accumObs": 16.3,
            "accumNorm": 51.8,
            "thresholdP20": 36.5,
            "thresholdP10": 31.2
          },
          {
            "day": 8,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0.9,
            "accumObs": 17.2,
            "accumNorm": 52.7,
            "thresholdP20": 35.9,
            "thresholdP10": 31.4
          },
          {
            "day": 9,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 17.2,
            "accumNorm": 54.4,
            "thresholdP20": 37.9,
            "thresholdP10": 32.7
          },
          {
            "day": 10,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 1,
            "accumObs": 18.2,
            "accumNorm": 54.7,
            "thresholdP20": 39.3,
            "thresholdP10": 32.4
          },
          {
            "day": 11,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 2.1,
            "accumObs": 20.3,
            "accumNorm": 55.7,
            "thresholdP20": 40,
            "thresholdP10": 32.5
          },
          {
            "day": 12,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.4,
            "accumObs": 21.7,
            "accumNorm": 56,
            "thresholdP20": 40.8,
            "thresholdP10": 35
          },
          {
            "day": 13,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 1,
            "accumObs": 22.7,
            "accumNorm": 56.8,
            "thresholdP20": 41.3,
            "thresholdP10": 36.2
          },
          {
            "day": 14,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 1.7,
            "accumObs": 24.4,
            "accumNorm": 54.9,
            "thresholdP20": 40.4,
            "thresholdP10": 36.4
          },
          {
            "day": 15,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 3.5,
            "accumObs": 27.9,
            "accumNorm": 54.9,
            "thresholdP20": 38,
            "thresholdP10": 35.5
          },
          {
            "day": 16,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.4,
            "accumObs": 32.3,
            "accumNorm": 54.7,
            "thresholdP20": 37.8,
            "thresholdP10": 35.2
          },
          {
            "day": 17,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 4.4,
            "accumObs": 36.7,
            "accumNorm": 58.9,
            "thresholdP20": 39.2,
            "thresholdP10": 35.5
          },
          {
            "day": 18,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 4.2,
            "accumObs": 40.9,
            "accumNorm": 59.5,
            "thresholdP20": 40,
            "thresholdP10": 35.3
          },
          {
            "day": 19,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.5,
            "accumObs": 44.4,
            "accumNorm": 59.9,
            "thresholdP20": 42.2,
            "thresholdP10": 35
          },
          {
            "day": 20,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 4.3,
            "accumObs": 48.7,
            "accumNorm": 60.4,
            "thresholdP20": 43.1,
            "thresholdP10": 35.9
          },
          {
            "day": 21,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.2,
            "accumObs": 50.9,
            "accumNorm": 61.1,
            "thresholdP20": 44.1,
            "thresholdP10": 37.6
          },
          {
            "day": 22,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 2.5,
            "accumObs": 53.4,
            "accumNorm": 62.5,
            "thresholdP20": 44.1,
            "thresholdP10": 38.6
          },
          {
            "day": 23,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1.6,
            "accumObs": 55,
            "accumNorm": 63.1,
            "thresholdP20": 43.7,
            "thresholdP10": 40.8
          },
          {
            "day": 24,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.7,
            "accumObs": 56.7,
            "accumNorm": 66.9,
            "thresholdP20": 44.1,
            "thresholdP10": 40
          },
          {
            "day": 25,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 3.7,
            "accumObs": 60.4,
            "accumNorm": 69.1,
            "thresholdP20": 46.3,
            "thresholdP10": 40.1
          },
          {
            "day": 26,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 1.9,
            "accumObs": 62.3,
            "accumNorm": 69.8,
            "thresholdP20": 48.4,
            "thresholdP10": 41
          },
          {
            "day": 27,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.3,
            "accumObs": 66.6,
            "accumNorm": 70,
            "thresholdP20": 49.9,
            "thresholdP10": 41.3
          },
          {
            "day": 28,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2,
            "accumObs": 68.6,
            "accumNorm": 69.5,
            "thresholdP20": 50.2,
            "thresholdP10": 41.9
          },
          {
            "day": 29,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 68.6,
            "accumNorm": 70.3,
            "thresholdP20": 52.8,
            "thresholdP10": 42.8
          },
          {
            "day": 30,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0.8,
            "accumObs": 69.4,
            "accumNorm": 72.2,
            "thresholdP20": 53.3,
            "thresholdP10": 45.5
          },
          {
            "day": 31,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 1.4,
            "accumObs": 70.8,
            "accumNorm": 72,
            "thresholdP20": 55.6,
            "thresholdP10": 48
          },
          {
            "day": 32,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.9,
            "accumObs": 71.7,
            "accumNorm": 73.9,
            "thresholdP20": 57,
            "thresholdP10": 50.5
          },
          {
            "day": 33,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 2.1,
            "accumObs": 73.8,
            "accumNorm": 76.7,
            "thresholdP20": 57.4,
            "thresholdP10": 52.5
          },
          {
            "day": 34,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.6,
            "accumObs": 74.4,
            "accumNorm": 77,
            "thresholdP20": 59.2,
            "thresholdP10": 53.6
          },
          {
            "day": 35,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 74.4,
            "accumNorm": 78.1,
            "thresholdP20": 61.9,
            "thresholdP10": 52.8
          },
          {
            "day": 36,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.7,
            "accumObs": 76.1,
            "accumNorm": 79.1,
            "thresholdP20": 63.9,
            "thresholdP10": 52.9
          },
          {
            "day": 37,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 77,
            "accumNorm": 80.5,
            "thresholdP20": 65.1,
            "thresholdP10": 52.9
          },
          {
            "day": 38,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.5,
            "accumObs": 82.5,
            "accumNorm": 82.1,
            "thresholdP20": 64.8,
            "thresholdP10": 54.2
          },
          {
            "day": 39,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.8,
            "accumObs": 84.3,
            "accumNorm": 83.7,
            "thresholdP20": 65.1,
            "thresholdP10": 56.5
          },
          {
            "day": 40,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 84.3,
            "accumNorm": 84.4,
            "thresholdP20": 66.8,
            "thresholdP10": 57.5
          },
          {
            "day": 41,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 84.3,
            "accumNorm": 87,
            "thresholdP20": 68,
            "thresholdP10": 57.4
          },
          {
            "day": 42,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 84.3,
            "accumNorm": 89.6,
            "thresholdP20": 68.5,
            "thresholdP10": 60.9
          },
          {
            "day": 43,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 84.3,
            "accumNorm": 91.5,
            "thresholdP20": 69.8,
            "thresholdP10": 62.3
          },
          {
            "day": 44,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 84.3,
            "accumNorm": 95.9,
            "thresholdP20": 72.2,
            "thresholdP10": 63
          },
          {
            "day": 45,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 84.3,
            "accumNorm": 96.3,
            "thresholdP20": 70.7,
            "thresholdP10": 64.9
          },
          {
            "day": 46,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.2,
            "accumObs": 84.5,
            "accumNorm": 98.3,
            "thresholdP20": 72.9,
            "thresholdP10": 65.6
          },
          {
            "day": 47,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.9,
            "accumObs": 85.4,
            "accumNorm": 101.2,
            "thresholdP20": 73.8,
            "thresholdP10": 69.4
          },
          {
            "day": 48,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.6,
            "accumObs": 86,
            "accumNorm": 104.2,
            "thresholdP20": 75.5,
            "thresholdP10": 69.3
          },
          {
            "day": 49,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0.7,
            "accumObs": 86.7,
            "accumNorm": 104.2,
            "thresholdP20": 80,
            "thresholdP10": 71.7
          },
          {
            "day": 50,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 1,
            "accumObs": 87.7,
            "accumNorm": 105.9,
            "thresholdP20": 80.3,
            "thresholdP10": 74.3
          },
          {
            "day": 51,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0.3,
            "accumObs": 88,
            "accumNorm": 108.2,
            "thresholdP20": 79.2,
            "thresholdP10": 75.7
          },
          {
            "day": 52,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.1,
            "accumObs": 88.1,
            "accumNorm": 110.4,
            "thresholdP20": 82.8,
            "thresholdP10": 76.9
          },
          {
            "day": 53,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0.2,
            "accumObs": 88.3,
            "accumNorm": 112.3,
            "thresholdP20": 84,
            "thresholdP10": 80.4
          },
          {
            "day": 54,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.5,
            "accumObs": 88.8,
            "accumNorm": 116.8,
            "thresholdP20": 86.2,
            "thresholdP10": 80.3
          },
          {
            "day": 55,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 5.1,
            "accumObs": 93.9,
            "accumNorm": 120.8,
            "thresholdP20": 88.7,
            "thresholdP10": 79.7
          },
          {
            "day": 56,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.4,
            "accumObs": 94.3,
            "accumNorm": 122,
            "thresholdP20": 91.4,
            "thresholdP10": 79.7
          },
          {
            "day": 57,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 1.5,
            "accumObs": 95.8,
            "accumNorm": 123.3,
            "thresholdP20": 94.4,
            "thresholdP10": 82.7
          },
          {
            "day": 58,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.4,
            "accumObs": 97.2,
            "accumNorm": 121.9,
            "thresholdP20": 97.3,
            "thresholdP10": 86.4
          },
          {
            "day": 59,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 1.8,
            "accumObs": 99,
            "accumNorm": 122.9,
            "thresholdP20": 99.2,
            "thresholdP10": 93.8
          },
          {
            "day": 60,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.1,
            "accumObs": 101.1,
            "accumNorm": 129.2,
            "thresholdP20": 109.1,
            "thresholdP10": 95.8
          }
        ]
      },
      "90": {
        "estadoCalculo": "EXITOSO",
        "localidad": {
          "id": "ocongate",
          "distrito": "OCONGATE",
          "departamento": "CUSCO",
          "provincia": "QUISPICANCHI",
          "lat": -13.6267,
          "lon": -71.3856,
          "altitud_msnm": 3533
        },
        "ventanaDias": 90,
        "fechaCorte": "2026-10-21",
        "latenciaDias": 10,
        "indicadorFrescura": "Datos consolidados al: 2026-10-21 (hace 10 días) | Modelo: ECMWF ERA5",
        "acumuladoObservadoMm": 146.6,
        "normalClimatologicaMm": 157.55,
        "anomaliaPorcentual": -7,
        "clasificacion": {
          "codigo": "LIGERAMENTE_BAJA",
          "etiquetaAmigable": "Lluvia Ligeramente Baja",
          "colorHex": "#d97706",
          "bgHex": "#fef3c7",
          "borderHex": "#fcd34d",
          "nivelAlerta": 0,
          "diagnostico": "En los últimos 90 días la lluvia fue ligeramente inferior a lo esperado, dentro de oscilaciones manejables.",
          "recomendacionAccion": "Seguimiento preventivo regular; la lluvia está algo por debajo de lo habitual."
        },
        "umbralesReferenciaMm": {
          "limiteCriticoP10": 111.5,
          "limiteEscasoP20": 133.5,
          "limiteLigBajoP40": 150.02,
          "normalMedianaP50": 157.55,
          "limiteAbundanteP60": 159.28,
          "limiteExcesivoP80": 177.22
        },
        "percentilVisibleAsesor": false,
        "completitud": {
          "diasValidos": 90,
          "diasRequeridos": 90,
          "porcentajeCompletitud": 100
        },
        "chartSeries": [
          {
            "day": 1,
            "date": "07-24",
            "fullDate": "2026-07-24",
            "dailyRain": 0.7,
            "accumObs": 0.7,
            "accumNorm": 97.5,
            "thresholdP20": 67.1,
            "thresholdP10": 61.1
          },
          {
            "day": 2,
            "date": "07-25",
            "fullDate": "2026-07-25",
            "dailyRain": 1.4,
            "accumObs": 2.1,
            "accumNorm": 95.6,
            "thresholdP20": 65.5,
            "thresholdP10": 57.3
          },
          {
            "day": 3,
            "date": "07-26",
            "fullDate": "2026-07-26",
            "dailyRain": 0.1,
            "accumObs": 2.2,
            "accumNorm": 89.8,
            "thresholdP20": 64.2,
            "thresholdP10": 57.2
          },
          {
            "day": 4,
            "date": "07-27",
            "fullDate": "2026-07-27",
            "dailyRain": 0,
            "accumObs": 2.2,
            "accumNorm": 85.7,
            "thresholdP20": 62.7,
            "thresholdP10": 53.3
          },
          {
            "day": 5,
            "date": "07-28",
            "fullDate": "2026-07-28",
            "dailyRain": 0,
            "accumObs": 2.2,
            "accumNorm": 84.6,
            "thresholdP20": 62.3,
            "thresholdP10": 50.7
          },
          {
            "day": 6,
            "date": "07-29",
            "fullDate": "2026-07-29",
            "dailyRain": 0,
            "accumObs": 2.2,
            "accumNorm": 82,
            "thresholdP20": 62.3,
            "thresholdP10": 48.2
          },
          {
            "day": 7,
            "date": "07-30",
            "fullDate": "2026-07-30",
            "dailyRain": 0.5,
            "accumObs": 2.7,
            "accumNorm": 79.9,
            "thresholdP20": 60.9,
            "thresholdP10": 47.9
          },
          {
            "day": 8,
            "date": "07-31",
            "fullDate": "2026-07-31",
            "dailyRain": 0.2,
            "accumObs": 2.9,
            "accumNorm": 81.4,
            "thresholdP20": 57.5,
            "thresholdP10": 47.1
          },
          {
            "day": 9,
            "date": "08-01",
            "fullDate": "2026-08-01",
            "dailyRain": 0,
            "accumObs": 2.9,
            "accumNorm": 81.1,
            "thresholdP20": 56.7,
            "thresholdP10": 49.1
          },
          {
            "day": 10,
            "date": "08-02",
            "fullDate": "2026-08-02",
            "dailyRain": 0,
            "accumObs": 2.9,
            "accumNorm": 80.8,
            "thresholdP20": 56.6,
            "thresholdP10": 48.6
          },
          {
            "day": 11,
            "date": "08-03",
            "fullDate": "2026-08-03",
            "dailyRain": 0,
            "accumObs": 2.9,
            "accumNorm": 80.3,
            "thresholdP20": 56.8,
            "thresholdP10": 46.1
          },
          {
            "day": 12,
            "date": "08-04",
            "fullDate": "2026-08-04",
            "dailyRain": 0,
            "accumObs": 2.9,
            "accumNorm": 79.9,
            "thresholdP20": 56.6,
            "thresholdP10": 45.1
          },
          {
            "day": 13,
            "date": "08-05",
            "fullDate": "2026-08-05",
            "dailyRain": 0,
            "accumObs": 2.9,
            "accumNorm": 78.2,
            "thresholdP20": 57,
            "thresholdP10": 44
          },
          {
            "day": 14,
            "date": "08-06",
            "fullDate": "2026-08-06",
            "dailyRain": 0,
            "accumObs": 2.9,
            "accumNorm": 75.1,
            "thresholdP20": 56.6,
            "thresholdP10": 43.1
          },
          {
            "day": 15,
            "date": "08-07",
            "fullDate": "2026-08-07",
            "dailyRain": 0.1,
            "accumObs": 3,
            "accumNorm": 73.4,
            "thresholdP20": 56.7,
            "thresholdP10": 42.3
          },
          {
            "day": 16,
            "date": "08-08",
            "fullDate": "2026-08-08",
            "dailyRain": 0,
            "accumObs": 3,
            "accumNorm": 73.2,
            "thresholdP20": 56.1,
            "thresholdP10": 42.1
          },
          {
            "day": 17,
            "date": "08-09",
            "fullDate": "2026-08-09",
            "dailyRain": 1.4,
            "accumObs": 4.4,
            "accumNorm": 73.8,
            "thresholdP20": 57.1,
            "thresholdP10": 41.3
          },
          {
            "day": 18,
            "date": "08-10",
            "fullDate": "2026-08-10",
            "dailyRain": 7.6,
            "accumObs": 12,
            "accumNorm": 73.7,
            "thresholdP20": 57.5,
            "thresholdP10": 40.5
          },
          {
            "day": 19,
            "date": "08-11",
            "fullDate": "2026-08-11",
            "dailyRain": 2.4,
            "accumObs": 14.4,
            "accumNorm": 76.6,
            "thresholdP20": 57.2,
            "thresholdP10": 39.8
          },
          {
            "day": 20,
            "date": "08-12",
            "fullDate": "2026-08-12",
            "dailyRain": 1.9,
            "accumObs": 16.3,
            "accumNorm": 76.2,
            "thresholdP20": 56,
            "thresholdP10": 39.5
          },
          {
            "day": 21,
            "date": "08-13",
            "fullDate": "2026-08-13",
            "dailyRain": 0,
            "accumObs": 16.3,
            "accumNorm": 77.6,
            "thresholdP20": 54.8,
            "thresholdP10": 40.5
          },
          {
            "day": 22,
            "date": "08-14",
            "fullDate": "2026-08-14",
            "dailyRain": 0,
            "accumObs": 16.3,
            "accumNorm": 75.6,
            "thresholdP20": 54.6,
            "thresholdP10": 40.6
          },
          {
            "day": 23,
            "date": "08-15",
            "fullDate": "2026-08-15",
            "dailyRain": 0,
            "accumObs": 16.3,
            "accumNorm": 75.9,
            "thresholdP20": 54.9,
            "thresholdP10": 41
          },
          {
            "day": 24,
            "date": "08-16",
            "fullDate": "2026-08-16",
            "dailyRain": 0.6,
            "accumObs": 16.9,
            "accumNorm": 75.5,
            "thresholdP20": 54.3,
            "thresholdP10": 42.4
          },
          {
            "day": 25,
            "date": "08-17",
            "fullDate": "2026-08-17",
            "dailyRain": 8.9,
            "accumObs": 25.8,
            "accumNorm": 76.3,
            "thresholdP20": 54.6,
            "thresholdP10": 42.9
          },
          {
            "day": 26,
            "date": "08-18",
            "fullDate": "2026-08-18",
            "dailyRain": 16.4,
            "accumObs": 42.2,
            "accumNorm": 76.4,
            "thresholdP20": 53.7,
            "thresholdP10": 45
          },
          {
            "day": 27,
            "date": "08-19",
            "fullDate": "2026-08-19",
            "dailyRain": 0,
            "accumObs": 42.2,
            "accumNorm": 78.1,
            "thresholdP20": 53.6,
            "thresholdP10": 45.6
          },
          {
            "day": 28,
            "date": "08-20",
            "fullDate": "2026-08-20",
            "dailyRain": 0.1,
            "accumObs": 42.3,
            "accumNorm": 77.7,
            "thresholdP20": 53.8,
            "thresholdP10": 47
          },
          {
            "day": 29,
            "date": "08-21",
            "fullDate": "2026-08-21",
            "dailyRain": 0.8,
            "accumObs": 43.1,
            "accumNorm": 77.4,
            "thresholdP20": 53.7,
            "thresholdP10": 50
          },
          {
            "day": 30,
            "date": "08-22",
            "fullDate": "2026-08-22",
            "dailyRain": 2.4,
            "accumObs": 45.5,
            "accumNorm": 74.2,
            "thresholdP20": 55.3,
            "thresholdP10": 50
          },
          {
            "day": 31,
            "date": "08-23",
            "fullDate": "2026-08-23",
            "dailyRain": 6,
            "accumObs": 51.5,
            "accumNorm": 75.9,
            "thresholdP20": 55.2,
            "thresholdP10": 47.8
          },
          {
            "day": 32,
            "date": "08-24",
            "fullDate": "2026-08-24",
            "dailyRain": 9.1,
            "accumObs": 60.6,
            "accumNorm": 77,
            "thresholdP20": 56.1,
            "thresholdP10": 45.3
          },
          {
            "day": 33,
            "date": "08-25",
            "fullDate": "2026-08-25",
            "dailyRain": 0,
            "accumObs": 60.6,
            "accumNorm": 80.1,
            "thresholdP20": 55.9,
            "thresholdP10": 43.5
          },
          {
            "day": 34,
            "date": "08-26",
            "fullDate": "2026-08-26",
            "dailyRain": 0.1,
            "accumObs": 60.7,
            "accumNorm": 79.4,
            "thresholdP20": 55.7,
            "thresholdP10": 44
          },
          {
            "day": 35,
            "date": "08-27",
            "fullDate": "2026-08-27",
            "dailyRain": 0,
            "accumObs": 60.7,
            "accumNorm": 78.9,
            "thresholdP20": 54.3,
            "thresholdP10": 45.5
          },
          {
            "day": 36,
            "date": "08-28",
            "fullDate": "2026-08-28",
            "dailyRain": 0.6,
            "accumObs": 61.3,
            "accumNorm": 80.5,
            "thresholdP20": 54.3,
            "thresholdP10": 47.7
          },
          {
            "day": 37,
            "date": "08-29",
            "fullDate": "2026-08-29",
            "dailyRain": 0.5,
            "accumObs": 61.8,
            "accumNorm": 80.5,
            "thresholdP20": 55.6,
            "thresholdP10": 49.4
          },
          {
            "day": 38,
            "date": "08-30",
            "fullDate": "2026-08-30",
            "dailyRain": 0.9,
            "accumObs": 62.7,
            "accumNorm": 80.9,
            "thresholdP20": 55.9,
            "thresholdP10": 50.1
          },
          {
            "day": 39,
            "date": "08-31",
            "fullDate": "2026-08-31",
            "dailyRain": 0,
            "accumObs": 62.7,
            "accumNorm": 81,
            "thresholdP20": 56,
            "thresholdP10": 51.1
          },
          {
            "day": 40,
            "date": "09-01",
            "fullDate": "2026-09-01",
            "dailyRain": 1,
            "accumObs": 63.7,
            "accumNorm": 80,
            "thresholdP20": 56.4,
            "thresholdP10": 50.8
          },
          {
            "day": 41,
            "date": "09-02",
            "fullDate": "2026-09-02",
            "dailyRain": 2.1,
            "accumObs": 65.8,
            "accumNorm": 79.1,
            "thresholdP20": 57.3,
            "thresholdP10": 51
          },
          {
            "day": 42,
            "date": "09-03",
            "fullDate": "2026-09-03",
            "dailyRain": 1.4,
            "accumObs": 67.2,
            "accumNorm": 78.8,
            "thresholdP20": 58.2,
            "thresholdP10": 52.6
          },
          {
            "day": 43,
            "date": "09-04",
            "fullDate": "2026-09-04",
            "dailyRain": 1,
            "accumObs": 68.2,
            "accumNorm": 78.7,
            "thresholdP20": 57.1,
            "thresholdP10": 53.3
          },
          {
            "day": 44,
            "date": "09-05",
            "fullDate": "2026-09-05",
            "dailyRain": 1.7,
            "accumObs": 69.9,
            "accumNorm": 78.8,
            "thresholdP20": 57.2,
            "thresholdP10": 54.6
          },
          {
            "day": 45,
            "date": "09-06",
            "fullDate": "2026-09-06",
            "dailyRain": 3.5,
            "accumObs": 73.4,
            "accumNorm": 75.1,
            "thresholdP20": 57.6,
            "thresholdP10": 55.1
          },
          {
            "day": 46,
            "date": "09-07",
            "fullDate": "2026-09-07",
            "dailyRain": 4.4,
            "accumObs": 77.8,
            "accumNorm": 74.2,
            "thresholdP20": 57.5,
            "thresholdP10": 55.2
          },
          {
            "day": 47,
            "date": "09-08",
            "fullDate": "2026-09-08",
            "dailyRain": 4.4,
            "accumObs": 82.2,
            "accumNorm": 72.3,
            "thresholdP20": 57.3,
            "thresholdP10": 56.7
          },
          {
            "day": 48,
            "date": "09-09",
            "fullDate": "2026-09-09",
            "dailyRain": 4.2,
            "accumObs": 86.4,
            "accumNorm": 77.1,
            "thresholdP20": 59,
            "thresholdP10": 57.4
          },
          {
            "day": 49,
            "date": "09-10",
            "fullDate": "2026-09-10",
            "dailyRain": 3.5,
            "accumObs": 89.9,
            "accumNorm": 78.2,
            "thresholdP20": 60.6,
            "thresholdP10": 57.7
          },
          {
            "day": 50,
            "date": "09-11",
            "fullDate": "2026-09-11",
            "dailyRain": 4.3,
            "accumObs": 94.2,
            "accumNorm": 78,
            "thresholdP20": 63.7,
            "thresholdP10": 58.3
          },
          {
            "day": 51,
            "date": "09-12",
            "fullDate": "2026-09-12",
            "dailyRain": 2.2,
            "accumObs": 96.4,
            "accumNorm": 78.8,
            "thresholdP20": 65.9,
            "thresholdP10": 59.7
          },
          {
            "day": 52,
            "date": "09-13",
            "fullDate": "2026-09-13",
            "dailyRain": 2.5,
            "accumObs": 98.9,
            "accumNorm": 79.5,
            "thresholdP20": 67.7,
            "thresholdP10": 60.3
          },
          {
            "day": 53,
            "date": "09-14",
            "fullDate": "2026-09-14",
            "dailyRain": 1.6,
            "accumObs": 100.5,
            "accumNorm": 80.8,
            "thresholdP20": 68.2,
            "thresholdP10": 62.5
          },
          {
            "day": 54,
            "date": "09-15",
            "fullDate": "2026-09-15",
            "dailyRain": 1.7,
            "accumObs": 102.2,
            "accumNorm": 82.3,
            "thresholdP20": 69.7,
            "thresholdP10": 64.3
          },
          {
            "day": 55,
            "date": "09-16",
            "fullDate": "2026-09-16",
            "dailyRain": 3.7,
            "accumObs": 105.9,
            "accumNorm": 84.4,
            "thresholdP20": 70,
            "thresholdP10": 64.6
          },
          {
            "day": 56,
            "date": "09-17",
            "fullDate": "2026-09-17",
            "dailyRain": 1.9,
            "accumObs": 107.8,
            "accumNorm": 87.2,
            "thresholdP20": 70.8,
            "thresholdP10": 65.1
          },
          {
            "day": 57,
            "date": "09-18",
            "fullDate": "2026-09-18",
            "dailyRain": 4.3,
            "accumObs": 112.1,
            "accumNorm": 88.6,
            "thresholdP20": 71.8,
            "thresholdP10": 65.1
          },
          {
            "day": 58,
            "date": "09-19",
            "fullDate": "2026-09-19",
            "dailyRain": 2,
            "accumObs": 114.1,
            "accumNorm": 89.3,
            "thresholdP20": 73.1,
            "thresholdP10": 65.3
          },
          {
            "day": 59,
            "date": "09-20",
            "fullDate": "2026-09-20",
            "dailyRain": 0,
            "accumObs": 114.1,
            "accumNorm": 90.5,
            "thresholdP20": 77.2,
            "thresholdP10": 67.1
          },
          {
            "day": 60,
            "date": "09-21",
            "fullDate": "2026-09-21",
            "dailyRain": 0.8,
            "accumObs": 114.9,
            "accumNorm": 93.5,
            "thresholdP20": 76.4,
            "thresholdP10": 68.5
          },
          {
            "day": 61,
            "date": "09-22",
            "fullDate": "2026-09-22",
            "dailyRain": 1.4,
            "accumObs": 116.3,
            "accumNorm": 94.4,
            "thresholdP20": 77.2,
            "thresholdP10": 68.7
          },
          {
            "day": 62,
            "date": "09-23",
            "fullDate": "2026-09-23",
            "dailyRain": 0.9,
            "accumObs": 117.2,
            "accumNorm": 96.4,
            "thresholdP20": 78.8,
            "thresholdP10": 68.7
          },
          {
            "day": 63,
            "date": "09-24",
            "fullDate": "2026-09-24",
            "dailyRain": 2.1,
            "accumObs": 119.3,
            "accumNorm": 98.8,
            "thresholdP20": 82.1,
            "thresholdP10": 69.4
          },
          {
            "day": 64,
            "date": "09-25",
            "fullDate": "2026-09-25",
            "dailyRain": 0.6,
            "accumObs": 119.9,
            "accumNorm": 100.3,
            "thresholdP20": 82.8,
            "thresholdP10": 70.4
          },
          {
            "day": 65,
            "date": "09-26",
            "fullDate": "2026-09-26",
            "dailyRain": 0,
            "accumObs": 119.9,
            "accumNorm": 101.1,
            "thresholdP20": 82.8,
            "thresholdP10": 71.8
          },
          {
            "day": 66,
            "date": "09-27",
            "fullDate": "2026-09-27",
            "dailyRain": 1.7,
            "accumObs": 121.6,
            "accumNorm": 101.8,
            "thresholdP20": 85.5,
            "thresholdP10": 73
          },
          {
            "day": 67,
            "date": "09-28",
            "fullDate": "2026-09-28",
            "dailyRain": 0.9,
            "accumObs": 122.5,
            "accumNorm": 103,
            "thresholdP20": 87.5,
            "thresholdP10": 73.1
          },
          {
            "day": 68,
            "date": "09-29",
            "fullDate": "2026-09-29",
            "dailyRain": 5.5,
            "accumObs": 128,
            "accumNorm": 104.2,
            "thresholdP20": 88,
            "thresholdP10": 74
          },
          {
            "day": 69,
            "date": "09-30",
            "fullDate": "2026-09-30",
            "dailyRain": 1.8,
            "accumObs": 129.8,
            "accumNorm": 104.5,
            "thresholdP20": 88.5,
            "thresholdP10": 75.3
          },
          {
            "day": 70,
            "date": "10-01",
            "fullDate": "2026-10-01",
            "dailyRain": 0,
            "accumObs": 129.8,
            "accumNorm": 105.1,
            "thresholdP20": 84.6,
            "thresholdP10": 76.4
          },
          {
            "day": 71,
            "date": "10-02",
            "fullDate": "2026-10-02",
            "dailyRain": 0,
            "accumObs": 129.8,
            "accumNorm": 109.1,
            "thresholdP20": 83.7,
            "thresholdP10": 78.9
          },
          {
            "day": 72,
            "date": "10-03",
            "fullDate": "2026-10-03",
            "dailyRain": 0,
            "accumObs": 129.8,
            "accumNorm": 111.5,
            "thresholdP20": 87.1,
            "thresholdP10": 79.4
          },
          {
            "day": 73,
            "date": "10-04",
            "fullDate": "2026-10-04",
            "dailyRain": 0,
            "accumObs": 129.8,
            "accumNorm": 112.8,
            "thresholdP20": 91.2,
            "thresholdP10": 79.6
          },
          {
            "day": 74,
            "date": "10-05",
            "fullDate": "2026-10-05",
            "dailyRain": 0,
            "accumObs": 129.8,
            "accumNorm": 114.9,
            "thresholdP20": 93.9,
            "thresholdP10": 80
          },
          {
            "day": 75,
            "date": "10-06",
            "fullDate": "2026-10-06",
            "dailyRain": 0,
            "accumObs": 129.8,
            "accumNorm": 116.1,
            "thresholdP20": 96.3,
            "thresholdP10": 81.9
          },
          {
            "day": 76,
            "date": "10-07",
            "fullDate": "2026-10-07",
            "dailyRain": 0.2,
            "accumObs": 130,
            "accumNorm": 117.7,
            "thresholdP20": 99.1,
            "thresholdP10": 82.1
          },
          {
            "day": 77,
            "date": "10-08",
            "fullDate": "2026-10-08",
            "dailyRain": 0.9,
            "accumObs": 130.9,
            "accumNorm": 118.7,
            "thresholdP20": 103.9,
            "thresholdP10": 83.9
          },
          {
            "day": 78,
            "date": "10-09",
            "fullDate": "2026-10-09",
            "dailyRain": 0.6,
            "accumObs": 131.5,
            "accumNorm": 122.7,
            "thresholdP20": 106.3,
            "thresholdP10": 86.7
          },
          {
            "day": 79,
            "date": "10-10",
            "fullDate": "2026-10-10",
            "dailyRain": 0.7,
            "accumObs": 132.2,
            "accumNorm": 125.9,
            "thresholdP20": 110.1,
            "thresholdP10": 86.9
          },
          {
            "day": 80,
            "date": "10-11",
            "fullDate": "2026-10-11",
            "dailyRain": 1,
            "accumObs": 133.2,
            "accumNorm": 127.6,
            "thresholdP20": 113.6,
            "thresholdP10": 86.3
          },
          {
            "day": 81,
            "date": "10-12",
            "fullDate": "2026-10-12",
            "dailyRain": 0.3,
            "accumObs": 133.5,
            "accumNorm": 129.9,
            "thresholdP20": 113.9,
            "thresholdP10": 86.5
          },
          {
            "day": 82,
            "date": "10-13",
            "fullDate": "2026-10-13",
            "dailyRain": 0.1,
            "accumObs": 133.6,
            "accumNorm": 132.2,
            "thresholdP20": 112.8,
            "thresholdP10": 87.6
          },
          {
            "day": 83,
            "date": "10-14",
            "fullDate": "2026-10-14",
            "dailyRain": 0.2,
            "accumObs": 133.8,
            "accumNorm": 135.4,
            "thresholdP20": 113.5,
            "thresholdP10": 91.8
          },
          {
            "day": 84,
            "date": "10-15",
            "fullDate": "2026-10-15",
            "dailyRain": 0.5,
            "accumObs": 134.3,
            "accumNorm": 137.7,
            "thresholdP20": 115.4,
            "thresholdP10": 88.6
          },
          {
            "day": 85,
            "date": "10-16",
            "fullDate": "2026-10-16",
            "dailyRain": 5.1,
            "accumObs": 139.4,
            "accumNorm": 143.3,
            "thresholdP20": 117,
            "thresholdP10": 90.2
          },
          {
            "day": 86,
            "date": "10-17",
            "fullDate": "2026-10-17",
            "dailyRain": 0.4,
            "accumObs": 139.8,
            "accumNorm": 145.8,
            "thresholdP20": 117.6,
            "thresholdP10": 93.5
          },
          {
            "day": 87,
            "date": "10-18",
            "fullDate": "2026-10-18",
            "dailyRain": 1.5,
            "accumObs": 141.3,
            "accumNorm": 149.2,
            "thresholdP20": 124.5,
            "thresholdP10": 95.9
          },
          {
            "day": 88,
            "date": "10-19",
            "fullDate": "2026-10-19",
            "dailyRain": 1.4,
            "accumObs": 142.7,
            "accumNorm": 150.9,
            "thresholdP20": 128.4,
            "thresholdP10": 100.5
          },
          {
            "day": 89,
            "date": "10-20",
            "fullDate": "2026-10-20",
            "dailyRain": 1.8,
            "accumObs": 144.5,
            "accumNorm": 153.4,
            "thresholdP20": 132.3,
            "thresholdP10": 107.4
          },
          {
            "day": 90,
            "date": "10-21",
            "fullDate": "2026-10-21",
            "dailyRain": 2.1,
            "accumObs": 146.6,
            "accumNorm": 157.6,
            "thresholdP20": 133.5,
            "thresholdP10": 111.5
          }
        ]
      }
    }
  }
};
