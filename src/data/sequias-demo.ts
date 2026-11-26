// Dataset tipado para el Módulo Sequías — Línea Base Oficial PISCO
// Andes Clima — Caja Los Andes
// GOBERNANZA: Climatología histórica oficial derivada de SENAMHI PISCOp v3.0 (1991–2020).
// Fecha de corte de datos: 31 de diciembre de 2025. Cero inferencia para 2026.
// Alertas operativas deshabilitadas (Piloto Interno).

const DEPT_PATHS = {
  "APURIMAC": "M201.7,304.2 L190.1,306.3 L182.6,304.7 L173.8,305.4 L166.7,303.2 L162.4,307.6 L160.4,312.4 L158.3,308.3 L148.4,305.9 L142.4,302.2 L131.7,306.6 L126.5,305.3 L122.4,307.9 L115.2,308.1 L112.6,310 L104.7,307.7 L100.4,308.7 L98.8,312.8 L89.9,319.2 L81.1,313.7 L80.4,306.3 L87.2,303.2 L84.6,297.5 L87,296.1 L84.4,290.1 L80.7,287.4 L86.9,271.5 L76,256.6 L75.2,251.4 L71,243.4 L68.5,242.3 L66.5,236.6 L60.9,229.6 L69.6,227.2 L61.4,220.6 L56.1,219.4 L53.6,208.5 L50,199.2 L54.3,191.4 L52.7,189.8 L55.5,182.8 L60,180.3 L63.3,188.5 L72.6,191 L80.4,194.6 L90.4,202 L98.9,203.1 L105.1,202.3 L117.6,205.7 L120.1,201 L132,203.4 L141.8,201.6 L146.6,198.6 L155.1,198.6 L156,200.7 L166.2,201.6 L171.5,206.3 L181.3,208.8 L183.5,211.2 L191.7,212 L207.3,216.5 L209.5,220.9 L220.8,224.7 L228.3,224.7 L238.9,231.2 L245.2,241.5 L247.6,243.4 L248.1,250.3 L246.3,255.6 L247.5,259.9 L243.3,263.7 L244.8,266 L233.1,275.3 L227.4,278.2 L226.3,282.7 L218.8,285.8 L214.3,285.4 L210.4,289.3 L206.6,289 L198.3,295.1 L202.8,299.6 L201.7,304.2 Z",
  "AREQUIPA": "M-85.3,369.1 L-82.7,368.4 L-77.7,359.7 L-73.7,357.2 L-70.6,349.4 L-63,344.9 L-56.9,343.9 L-51,340.5 L-46.2,343.6 L-33.8,344.6 L-27.9,343.9 L-16.7,346.9 L-10.9,347.4 L-9.7,353.2 L-12.1,357.9 L-1.1,362.1 L-3.1,364.8 L0,372.1 L11.7,373.2 L16.4,367.9 L22.7,364.9 L29,370.2 L23.7,381.5 L25.5,384.6 L39.1,373 L47.6,367.7 L46.9,361.8 L48.5,359.4 L54.3,359.2 L59.7,364.3 L67.9,368.7 L71.5,366.9 L81.9,366.3 L94.6,361.9 L100.2,365.4 L110.9,364.9 L112,356.8 L116.3,356.1 L124.2,357.8 L130.6,350.8 L131.2,347.8 L138.2,343.5 L143,337.6 L144.9,328.7 L140,324 L143.1,316.9 L149.8,312.8 L160.4,312.4 L162.4,307.6 L166.7,303.2 L173.8,305.4 L182.6,304.7 L190.1,306.3 L201.7,304.2 L200.2,308.4 L201.8,313.6 L208.9,317.9 L219,318.5 L226,316 L237.8,313.8 L239.6,318.2 L248.6,321.9 L250,316.7 L249.2,306.9 L255.1,301.8 L260.3,306.2 L258.4,309.7 L262.2,314.8 L265.9,314.9 L270.1,323 L276.1,323.7 L281.8,327.3 L279.5,333.2 L275.5,337.9 L290.4,339.9 L294,343.9 L299.3,342.7 L301.2,337.4 L307.7,338.9 L310.5,337.2 L308.2,330.3 L316.6,332.1 L323,338.9 L329.3,342.3 L335.4,338.7 L341.3,338.3 L348.3,342.3 L344.2,345.8 L346.4,349.6 L341.9,352.7 L345.9,356.3 L347.5,362.5 L344.9,367.6 L356.2,369.6 L359.8,366 L364.8,370.1 L362.5,372.9 L363.2,379.2 L373.2,385.8 L375.2,391.5 L371.2,397.5 L381.4,409 L384,413.6 L384.8,419.9 L379.9,420.1 L377.9,423.2 L380.3,435.4 L368.9,441 L365.7,441.1 L366.9,449.6 L369.3,453.7 L365,456.6 L355.5,453.5 L348.7,454.8 L337,454.2 L337.1,461.1 L333.3,466.5 L332.2,475.7 L328,477.9 L323.4,475.2 L317.2,476.9 L315.1,482.2 L315.5,487.3 L321.7,500.2 L326.7,500.3 L330.8,506.3 L315.5,519.4 L310,522.1 L288,516.1 L274.5,513.8 L269.5,511.7 L262.3,505.7 L249.5,499.9 L245.4,500.2 L230.5,490.4 L222,488.1 L221.2,484.1 L214.1,478.9 L204.4,473.9 L193.9,471.7 L175.6,469.6 L168.6,467.6 L152.7,458.6 L144.9,458.4 L137.6,456 L125.9,450.3 L118.6,449.7 L109.8,446.9 L108.8,443.5 L93.7,438.8 L75,434.5 L66.3,433.7 L63.1,431.6 L47.5,426.6 L45.3,424.5 L29.5,416.9 L27.1,411.6 L14.7,407.1 L6.4,405.3 L2.7,402.1 L-3.1,402.8 L-10.3,401.2 L-15.4,398.3 L-18,392.7 L-39.9,386.5 L-49.6,382.2 L-58.6,379.4 L-67.3,374.9 L-78,370.5 L-85.3,369.1 Z M343.7,447.4 L352.7,449.3 L353.5,444.5 L342.4,445 L343.7,447.4 Z",
  "CUSCO": "M201.7,304.2 L202.8,299.6 L198.3,295.1 L206.6,289 L210.4,289.3 L214.3,285.4 L218.8,285.8 L226.3,282.7 L227.4,278.2 L233.1,275.3 L244.8,266 L243.3,263.7 L247.5,259.9 L246.3,255.6 L248.1,250.3 L247.6,243.4 L245.2,241.5 L238.9,231.2 L228.3,224.7 L220.8,224.7 L209.5,220.9 L207.3,216.5 L191.7,212 L183.5,211.2 L181.3,208.8 L171.5,206.3 L166.2,201.6 L156,200.7 L155.1,198.6 L146.6,198.6 L141.8,201.6 L132,203.4 L120.1,201 L111.7,197.1 L105,190.9 L96.9,177.2 L93.9,175.1 L90.7,168.8 L85.9,165.4 L85.7,157.8 L78.3,153.2 L74.4,146.6 L63.4,136.3 L60.9,137.7 L55,134 L52.2,127.2 L45.6,116.8 L36.9,111 L35.3,103.2 L41.5,101.7 L50.4,103 L55,101.4 L62.1,105.2 L65.3,105.3 L73.1,114.5 L78.3,114.4 L80.1,106.1 L91.6,101.4 L94.2,96.4 L103.5,94.4 L98.5,88.6 L99.5,84.8 L95.2,82.2 L94.8,78.4 L89.3,73 L79.7,69.5 L80.1,61 L76.3,54.8 L81.7,49.2 L93.8,44.2 L90.5,39.2 L97.1,31.9 L106.9,25.9 L115,26 L121,24.1 L128.3,24.4 L140.5,21.9 L144.6,16.5 L146.9,21.9 L150.2,23.4 L148.8,27.5 L154.8,29.7 L166.1,31.9 L172.3,28.9 L175.8,31.7 L186.5,35.6 L194.7,36.1 L200.8,32.2 L212,27.6 L219.8,25.5 L227.4,28.7 L226.4,32 L221.5,36 L219,49.5 L206.5,58.9 L212.9,65.2 L210.6,68.7 L217.1,71.1 L215.4,74 L216.6,80.4 L222.4,81.1 L225.2,83.6 L224.1,87.6 L234.6,88 L243.4,90.2 L244.1,94.9 L242.2,102.9 L250.1,105.1 L256.8,109.7 L256.4,116.2 L247,119.7 L245.9,125.6 L250.3,126.7 L255.8,131.3 L258.6,137.5 L256.2,139.8 L266.9,143.8 L274.7,145 L281.7,149.2 L287.5,144.5 L297.9,141.2 L303.2,142 L314.4,151.6 L318.3,157.4 L325,156.5 L330.9,161.2 L337.8,163.8 L345,164.8 L345.6,174 L350.7,185.6 L359.6,188.5 L366.9,180.1 L372.8,175.4 L381.5,171.7 L390.8,175.1 L401.7,173.5 L409.7,174.7 L413.8,178.9 L423.3,179.4 L431.6,182.1 L428.1,187.6 L431.1,192.3 L430.3,197 L425.6,198.8 L424.5,203.4 L415.6,209.8 L414.7,213.9 L406.5,216.8 L402.3,220.6 L395.6,221.2 L393.4,227.5 L397.4,232.9 L394.9,235.1 L389.7,233.8 L382.8,237.5 L382.6,244.1 L379.4,251.4 L386.7,255.2 L385.2,259.5 L378.8,263.3 L375.2,268.3 L377.3,271.7 L373.7,276.4 L368.3,279.3 L365.7,283 L368.3,286.2 L364.5,291.2 L364,296.8 L351.6,304.6 L358.3,311.9 L362.7,310.7 L366.8,312.7 L364.8,318.1 L365.8,327.8 L363.7,330 L366.8,346.9 L368.3,350.2 L365.8,353 L369.4,356.4 L362.8,360.9 L359.8,366 L356.2,369.6 L344.9,367.6 L347.5,362.5 L345.9,356.3 L341.9,352.7 L346.4,349.6 L344.2,345.8 L348.3,342.3 L341.3,338.3 L335.4,338.7 L329.3,342.3 L323,338.9 L316.6,332.1 L308.2,330.3 L310.5,337.2 L307.7,338.9 L301.2,337.4 L299.3,342.7 L294,343.9 L290.4,339.9 L275.5,337.9 L279.5,333.2 L281.8,327.3 L276.1,323.7 L270.1,323 L265.9,314.9 L262.2,314.8 L258.4,309.7 L260.3,306.2 L255.1,301.8 L249.2,306.9 L250,316.7 L248.6,321.9 L239.6,318.2 L237.8,313.8 L226,316 L219,318.5 L208.9,317.9 L201.8,313.6 L200.2,308.4 L201.7,304.2 Z M337.1,289.4 L345.4,292.7 L346.9,290.8 L336.8,285.7 L337.1,289.4 Z",
  "MADRE DE DIOS": "M431.6,182.1 L423.3,179.4 L413.8,178.9 L409.7,174.7 L401.7,173.5 L390.8,175.1 L381.5,171.7 L372.8,175.4 L366.9,180.1 L359.6,188.5 L350.7,185.6 L345.6,174 L345,164.8 L337.8,163.8 L330.9,161.2 L325,156.5 L318.3,157.4 L314.4,151.6 L303.2,142 L297.9,141.2 L287.5,144.5 L281.7,149.2 L274.7,145 L266.9,143.8 L256.2,139.8 L258.6,137.5 L255.8,131.3 L250.3,126.7 L245.9,125.6 L247,119.7 L256.4,116.2 L256.8,109.7 L250.1,105.1 L242.2,102.9 L244.1,94.9 L243.4,90.2 L234.6,88 L224.1,87.6 L225.2,83.6 L222.4,81.1 L216.6,80.4 L215.4,74 L217.1,71.1 L210.6,68.7 L212.9,65.2 L206.5,58.9 L219,49.5 L221.5,36 L226.4,32 L227.4,28.7 L231.9,21.7 L231.7,17.1 L240.4,8.9 L233.4,5.5 L233.7,0.9 L239.4,-0.8 L248.1,0.9 L252,-0.9 L271.9,0 L284.7,-0.3 L305.5,-4 L324.7,-4 L334,-12.7 L335.7,-17.9 L339.7,-19.8 L338.8,-25.8 L342.5,-34.9 L350.1,-41.2 L361.4,-43.3 L367.8,-51.4 L367.9,-54.8 L372.6,-55.9 L377.5,-59.5 L384.3,-61.7 L396.7,-69.9 L396.4,-71.8 L402.7,-76.4 L400.2,-80.1 L400.8,-85.4 L406.7,-90 L406.8,-41.5 L406.8,0 L416.2,-5.5 L424.3,-0.4 L427.7,3.2 L440.5,5.9 L447.5,4.1 L452.5,4.5 L458.9,2.5 L464,-0.8 L471.4,-1.9 L479.6,-5.9 L485.5,-6.6 L497.9,-5.8 L503.2,-2.9 L514.8,-3.5 L519,-4.8 L522.7,-2.8 L559.6,41.5 L573.4,56.6 L588.3,76.1 L623,124.6 L618.8,131.6 L614.4,133.8 L615.8,138.1 L613.3,143.3 L603.1,150.6 L602.9,154.4 L599,156.6 L599,166.5 L550.6,182.4 L513.4,194.5 L477.3,186.5 L470.9,184.7 L430,175.7 L431.6,182.1 Z",
  "MOQUEGUA": "M348.8,566.7 L341.4,562.3 L323.1,555.1 L326.5,551.4 L324.6,547.4 L323,538 L320.6,530.8 L310,522.1 L315.5,519.4 L330.8,506.3 L326.7,500.3 L321.7,500.2 L315.5,487.3 L315.1,482.2 L317.2,476.9 L323.4,475.2 L328,477.9 L332.2,475.7 L333.3,466.5 L337.1,461.1 L337,454.2 L348.7,454.8 L355.5,453.5 L365,456.6 L369.3,453.7 L366.9,449.6 L365.7,441.1 L368.9,441 L380.3,435.4 L377.9,423.2 L379.9,420.1 L384.8,419.9 L384,413.6 L389.7,416.8 L396.6,418 L403.5,414.5 L412.7,414.4 L416.4,417.6 L429.3,421.7 L430.1,427.8 L434.8,432.7 L437.1,442.2 L432.3,447.4 L437.7,449.6 L441.3,455.2 L449.3,457.4 L455.1,462 L455.9,466 L464.8,469.8 L469.3,467.6 L474.3,469.9 L475,476 L468.9,478.8 L464.4,482.9 L464.1,489.4 L458.3,493.4 L447.2,494.5 L445.9,490.3 L451.8,482.5 L440.5,479.6 L425.8,485.3 L423.2,493.9 L424.9,505.2 L420.2,506.1 L416.2,512.4 L407.2,516.3 L399,517.2 L395.5,521.2 L391.5,530.1 L393.3,531.8 L377.4,544.6 L373.8,555.6 L364.9,554.9 L352.8,561.2 L348.8,566.7 Z",
  "PUNO": "M593.8,448.9 L593.8,434.8 L605.3,442 L605.3,444.3 L593.8,448.9 Z M514.1,522.3 L508.3,521.3 L504.1,523 L497.8,518.1 L490.9,518.7 L470.1,509.1 L469.3,503.1 L463.5,499 L458.3,493.4 L464.1,489.4 L464.4,482.9 L468.9,478.8 L475,476 L474.3,469.9 L469.3,467.6 L464.8,469.8 L455.9,466 L455.1,462 L449.3,457.4 L441.3,455.2 L437.7,449.6 L432.3,447.4 L437.1,442.2 L434.8,432.7 L430.1,427.8 L429.3,421.7 L416.4,417.6 L412.7,414.4 L403.5,414.5 L396.6,418 L389.7,416.8 L384,413.6 L381.4,409 L371.2,397.5 L375.2,391.5 L373.2,385.8 L363.2,379.2 L362.5,372.9 L364.8,370.1 L359.8,366 L362.8,360.9 L369.4,356.4 L365.8,353 L368.3,350.2 L366.8,346.9 L363.7,330 L365.8,327.8 L364.8,318.1 L366.8,312.7 L362.7,310.7 L358.3,311.9 L351.6,304.6 L364,296.8 L364.5,291.2 L368.3,286.2 L365.7,283 L368.3,279.3 L373.7,276.4 L377.3,271.7 L375.2,268.3 L378.8,263.3 L385.2,259.5 L386.7,255.2 L379.4,251.4 L382.6,244.1 L382.8,237.5 L389.7,233.8 L394.9,235.1 L397.4,232.9 L393.4,227.5 L395.6,221.2 L402.3,220.6 L406.5,216.8 L414.7,213.9 L415.6,209.8 L424.5,203.4 L425.6,198.8 L430.3,197 L431.1,192.3 L428.1,187.6 L431.6,182.1 L430,175.7 L470.9,184.7 L477.3,186.5 L513.4,194.5 L550.6,182.4 L599,166.5 L600.9,171.2 L598.7,175.8 L601.9,186.6 L594,206.6 L585.6,220.1 L578.1,220.7 L577.5,223.3 L587.4,229.1 L587,231.2 L593.9,233.8 L590.2,239.2 L586.8,240.4 L587.2,247.4 L591.7,251.3 L596.3,252.7 L600.7,262.7 L603.8,267.5 L589,267.5 L583.1,275.4 L586.4,280.4 L581.4,284.6 L575.6,286.8 L569.3,291.9 L568.3,297.4 L560.5,297.5 L559.5,303.8 L556.4,306 L560,310.8 L551.6,312.8 L545.8,315.8 L546.9,322.6 L544.9,328.1 L551.8,336.4 L553.4,340.2 L558.8,342.3 L570.3,351.7 L561,358.7 L557.4,363.1 L556.9,371.3 L552.8,368.6 L548.3,377 L536.8,372.4 L532.2,367.8 L522,361.8 L519,363 L514,358.9 L513.6,355.8 L507.7,351.7 L504.5,352.2 L499.6,358 L494.8,356.2 L486.1,356.8 L485.2,361.9 L480.8,365.3 L483.1,370.1 L489.9,378.6 L499.8,387 L502,392.9 L497.2,392.6 L491.5,389.2 L491.6,385.5 L486.3,381.6 L478.5,390.4 L472.6,389.7 L470.7,392.4 L471.8,397.7 L478.5,403 L487.4,406.3 L494.1,397.6 L500.1,401.4 L499.9,406.7 L506.1,408.5 L510.7,411.8 L522.7,412 L535,414.9 L538.1,419.3 L529.3,427.8 L530.3,432.7 L537.8,430.2 L545.3,436.2 L558.2,437.9 L568.8,436.4 L578.7,431.8 L587.4,436.7 L579.2,438.9 L582.4,443 L582.3,448.9 L575.6,453.8 L575.5,456.7 L580.8,461.9 L581.4,465.7 L585.3,469.9 L579.8,472.6 L566.1,475.8 L560.6,484.8 L551.2,491.5 L546.9,497.4 L541.3,500.4 L543.6,504.5 L535.3,506.6 L528.3,510.6 L523.4,511.7 L514.1,522.3 Z M486.9,349.5 L481.9,345.1 L479.2,346.6 L472.2,345.1 L469.5,341.5 L461.7,346.3 L467.8,348.4 L479.8,350.6 L486.9,349.5 Z",
  "TACNA": "M514.1,522.3 L521.4,522.8 L533.3,529.5 L533.2,540.3 L511.4,553.3 L497,552.1 L494.2,555.5 L496.5,561.8 L497,570.1 L502.4,576.9 L501.9,580.3 L495.1,591 L490.6,595.3 L478.8,603.4 L468.9,603.9 L458,608 L442.8,607.1 L432.9,610.7 L421.4,604.3 L399.6,595 L384.8,584.9 L377.5,582.8 L375.7,578.5 L362.9,571.3 L353.5,570.5 L348.8,566.7 L352.8,561.2 L364.9,554.9 L373.8,555.6 L377.4,544.6 L393.3,531.8 L391.5,530.1 L395.5,521.2 L399,517.2 L407.2,516.3 L416.2,512.4 L420.2,506.1 L424.9,505.2 L423.2,493.9 L425.8,485.3 L440.5,479.6 L451.8,482.5 L445.9,490.3 L447.2,494.5 L458.3,493.4 L463.5,499 L469.3,503.1 L470.1,509.1 L490.9,518.7 L497.8,518.1 L504.1,523 L508.3,521.3 L514.1,522.3 Z"
};

const CATEGORIES = {
  "DEFICIT_EXTREMO": {
    "label": "Déficit Extremo",
    "sub": "P ≤ 10",
    "color": "#dc2626",
    "bg": "#fee2e2",
    "border": "#fca5a5"
  },
  "DEFICIT_SEVERO": {
    "label": "Déficit Severo",
    "sub": "10 < P ≤ 20",
    "color": "#ea580c",
    "bg": "#ffedd5",
    "border": "#fdba74"
  },
  "DEFICIT_MODERADO": {
    "label": "Déficit Moderado",
    "sub": "20 < P ≤ 40",
    "color": "#d97706",
    "bg": "#fef3c7",
    "border": "#fcd34d"
  },
  "RANGO_NORMAL": {
    "label": "Rango Normal",
    "sub": "40 < P ≤ 60",
    "color": "#475569",
    "bg": "#f1f5f9",
    "border": "#cbd5e1"
  },
  "SUPERAVIT_MODERADO": {
    "label": "Superávit Moderado",
    "sub": "60 < P ≤ 80",
    "color": "#0d9488",
    "bg": "#ccfbf1",
    "border": "#5eead4"
  },
  "SUPERAVIT_ALTO": {
    "label": "Superávit Alto",
    "sub": "80 < P ≤ 100",
    "color": "#2563eb",
    "bg": "#dbeafe",
    "border": "#93c5fd"
  }
};

const LOCALITIES_DEMO = [
  {
    "id": "azangaro",
    "ubigeo": "210201",
    "departamento": "PUNO",
    "provincia": "AZANGARO",
    "distrito": "AZANGARO",
    "lat": -14.908,
    "lon": -70.1989,
    "altitud": 3859,
    "svgX": 452.5,
    "svgY": 324.7,
    "celdaPisco": {
      "lat": -14.95,
      "lon": -70.15,
      "distKm": 7.03,
      "latIdx": 169,
      "lonIdx": 112
    },
    "windows": {
      "30": {
        "accumObs": 86,
        "accumNorm": 85,
        "anomalyPct": 1.2,
        "percentile": 52.1,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 79.3,
          "correlacionVentana": 0.917,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 2.4,
            "accumNorm": 49.02,
            "thresholdP10": 21.67,
            "thresholdP20": 27.41
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 13.1,
            "accumNorm": 53.09,
            "thresholdP10": 23.54,
            "thresholdP20": 28.08
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 24.4,
            "accumNorm": 51.27,
            "thresholdP10": 24.14,
            "thresholdP20": 30.63
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 24.4,
            "accumNorm": 48.58,
            "thresholdP10": 26.17,
            "thresholdP20": 31.74
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 24.4,
            "accumNorm": 49.02,
            "thresholdP10": 31.73,
            "thresholdP20": 33.29
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 24.4,
            "accumNorm": 44.32,
            "thresholdP10": 27.77,
            "thresholdP20": 32.53
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 24.4,
            "accumNorm": 47.01,
            "thresholdP10": 26.71,
            "thresholdP20": 32.19
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 24.4,
            "accumNorm": 49.97,
            "thresholdP10": 27.39,
            "thresholdP20": 35.26
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 24.5,
            "accumNorm": 57.16,
            "thresholdP10": 27.4,
            "thresholdP20": 35.27
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 24.9,
            "accumNorm": 58.38,
            "thresholdP10": 27.93,
            "thresholdP20": 35.5
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 24.9,
            "accumNorm": 58.06,
            "thresholdP10": 29.26,
            "thresholdP20": 32.63
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 24.9,
            "accumNorm": 60.63,
            "thresholdP10": 29.21,
            "thresholdP20": 33.17
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 24.9,
            "accumNorm": 59.64,
            "thresholdP10": 30.6,
            "thresholdP20": 40.7
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 25.1,
            "accumNorm": 57.12,
            "thresholdP10": 28.01,
            "thresholdP20": 41.52
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 31.3,
            "accumNorm": 59.11,
            "thresholdP10": 28.88,
            "thresholdP20": 43.4
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 33,
            "accumNorm": 62.15,
            "thresholdP10": 31.61,
            "thresholdP20": 44.12
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 35.2,
            "accumNorm": 64.01,
            "thresholdP10": 32.08,
            "thresholdP20": 44.76
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 43,
            "accumNorm": 63.67,
            "thresholdP10": 32.3,
            "thresholdP20": 44.5
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 45,
            "accumNorm": 63.41,
            "thresholdP10": 35.38,
            "thresholdP20": 45.84
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 46.5,
            "accumNorm": 63.59,
            "thresholdP10": 40.67,
            "thresholdP20": 43.74
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 46.5,
            "accumNorm": 65.04,
            "thresholdP10": 40.21,
            "thresholdP20": 50.65
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 46.5,
            "accumNorm": 68.5,
            "thresholdP10": 40.21,
            "thresholdP20": 48.97
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 47.4,
            "accumNorm": 73.69,
            "thresholdP10": 40.93,
            "thresholdP20": 54.76
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 59.7,
            "accumNorm": 75.95,
            "thresholdP10": 42.51,
            "thresholdP20": 55.4
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 67.3,
            "accumNorm": 77.04,
            "thresholdP10": 45.72,
            "thresholdP20": 56.19
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 76.1,
            "accumNorm": 81.98,
            "thresholdP10": 45.87,
            "thresholdP20": 58.1
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 78.4,
            "accumNorm": 84.3,
            "thresholdP10": 58.75,
            "thresholdP20": 62.6
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 80.3,
            "accumNorm": 84.92,
            "thresholdP10": 61.25,
            "thresholdP20": 68.01
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 82.4,
            "accumNorm": 84.59,
            "thresholdP10": 62.47,
            "thresholdP20": 71.36
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 86,
            "accumNorm": 85.03,
            "thresholdP10": 64.43,
            "thresholdP20": 70.93
          }
        ]
      },
      "60": {
        "accumObs": 111.5,
        "accumNorm": 141.8,
        "anomalyPct": -21.3,
        "percentile": 21.7,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 79.3,
          "correlacionVentana": 0.944,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 75.39,
            "thresholdP10": 39.49,
            "thresholdP20": 50.44
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0,
            "accumNorm": 76.11,
            "thresholdP10": 40.47,
            "thresholdP20": 53.2
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0,
            "accumNorm": 79.42,
            "thresholdP10": 42.74,
            "thresholdP20": 53.13
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0,
            "accumNorm": 79.45,
            "thresholdP10": 43.36,
            "thresholdP20": 48.72
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0.2,
            "accumNorm": 77.92,
            "thresholdP10": 44.25,
            "thresholdP20": 54.67
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 0.6,
            "accumNorm": 79.72,
            "thresholdP10": 44.56,
            "thresholdP20": 56.91
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 1.4,
            "accumNorm": 80.87,
            "thresholdP10": 44.51,
            "thresholdP20": 57.85
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 4,
            "accumNorm": 83.8,
            "thresholdP10": 44.54,
            "thresholdP20": 57.35
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 6.3,
            "accumNorm": 81.12,
            "thresholdP10": 43.35,
            "thresholdP20": 58.06
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 6.8,
            "accumNorm": 80.16,
            "thresholdP10": 44.16,
            "thresholdP20": 58.79
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 6.9,
            "accumNorm": 81.66,
            "thresholdP10": 46.24,
            "thresholdP20": 62.94
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 10.6,
            "accumNorm": 81.02,
            "thresholdP10": 49.58,
            "thresholdP20": 64.46
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 10.6,
            "accumNorm": 78.33,
            "thresholdP10": 49.6,
            "thresholdP20": 65.07
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 10.6,
            "accumNorm": 78.15,
            "thresholdP10": 49.48,
            "thresholdP20": 65.44
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 10.7,
            "accumNorm": 84.27,
            "thresholdP10": 49.75,
            "thresholdP20": 65.8
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 11.8,
            "accumNorm": 87.55,
            "thresholdP10": 52.33,
            "thresholdP20": 66.47
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 13.6,
            "accumNorm": 90.74,
            "thresholdP10": 52.27,
            "thresholdP20": 65.68
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 13.8,
            "accumNorm": 91.86,
            "thresholdP10": 55.35,
            "thresholdP20": 67.34
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 13.8,
            "accumNorm": 91.47,
            "thresholdP10": 65.57,
            "thresholdP20": 68.08
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 13.8,
            "accumNorm": 91.34,
            "thresholdP10": 67.6,
            "thresholdP20": 70.66
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 13.9,
            "accumNorm": 90.16,
            "thresholdP10": 65.67,
            "thresholdP20": 71.78
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 15.5,
            "accumNorm": 89.86,
            "thresholdP10": 65.69,
            "thresholdP20": 71.25
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 15.6,
            "accumNorm": 89.64,
            "thresholdP10": 65.61,
            "thresholdP20": 71.47
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 17.5,
            "accumNorm": 88.89,
            "thresholdP10": 65.29,
            "thresholdP20": 73.78
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 17.5,
            "accumNorm": 88.97,
            "thresholdP10": 66.6,
            "thresholdP20": 74.61
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 18.2,
            "accumNorm": 90.4,
            "thresholdP10": 61.53,
            "thresholdP20": 70.1
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 20.5,
            "accumNorm": 92.11,
            "thresholdP10": 63.03,
            "thresholdP20": 71.85
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 25.3,
            "accumNorm": 93.89,
            "thresholdP10": 62.93,
            "thresholdP20": 74.18
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 25.3,
            "accumNorm": 93.33,
            "thresholdP10": 64.22,
            "thresholdP20": 75.72
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 25.5,
            "accumNorm": 92.36,
            "thresholdP10": 64.4,
            "thresholdP20": 72.36
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 27.9,
            "accumNorm": 93.61,
            "thresholdP10": 64.66,
            "thresholdP20": 72.03
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 38.6,
            "accumNorm": 92.16,
            "thresholdP10": 66.04,
            "thresholdP20": 72.22
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 49.9,
            "accumNorm": 93.24,
            "thresholdP10": 69.66,
            "thresholdP20": 72.75
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 49.9,
            "accumNorm": 93.78,
            "thresholdP10": 72.47,
            "thresholdP20": 76.11
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 49.9,
            "accumNorm": 96.3,
            "thresholdP10": 72.12,
            "thresholdP20": 78.22
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 49.9,
            "accumNorm": 97.28,
            "thresholdP10": 67.88,
            "thresholdP20": 72.73
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 49.9,
            "accumNorm": 100.58,
            "thresholdP10": 65.04,
            "thresholdP20": 73.81
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 49.9,
            "accumNorm": 103.32,
            "thresholdP10": 65.01,
            "thresholdP20": 78.72
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 50,
            "accumNorm": 113.77,
            "thresholdP10": 68.41,
            "thresholdP20": 77.54
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 50.4,
            "accumNorm": 109.02,
            "thresholdP10": 68.87,
            "thresholdP20": 75.48
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 50.4,
            "accumNorm": 108.89,
            "thresholdP10": 68,
            "thresholdP20": 78.75
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 50.4,
            "accumNorm": 110.41,
            "thresholdP10": 71.9,
            "thresholdP20": 79.97
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 50.4,
            "accumNorm": 110.97,
            "thresholdP10": 75.19,
            "thresholdP20": 80.02
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 50.5,
            "accumNorm": 116.25,
            "thresholdP10": 76.95,
            "thresholdP20": 81.26
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 56.8,
            "accumNorm": 117.21,
            "thresholdP10": 76.16,
            "thresholdP20": 85.33
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 58.5,
            "accumNorm": 120.38,
            "thresholdP10": 76.15,
            "thresholdP20": 84.58
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 60.7,
            "accumNorm": 121.54,
            "thresholdP10": 75.97,
            "thresholdP20": 83.3
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 68.5,
            "accumNorm": 119.11,
            "thresholdP10": 75.01,
            "thresholdP20": 83.53
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 70.5,
            "accumNorm": 117.77,
            "thresholdP10": 68.02,
            "thresholdP20": 80.75
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 72,
            "accumNorm": 118.09,
            "thresholdP10": 71.07,
            "thresholdP20": 78.41
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 72,
            "accumNorm": 120.35,
            "thresholdP10": 74.42,
            "thresholdP20": 80.06
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 72,
            "accumNorm": 126.49,
            "thresholdP10": 74.32,
            "thresholdP20": 81.5
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 72.9,
            "accumNorm": 132.64,
            "thresholdP10": 80.67,
            "thresholdP20": 81.72
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 85.1,
            "accumNorm": 134.83,
            "thresholdP10": 81.21,
            "thresholdP20": 82.58
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 92.8,
            "accumNorm": 136.75,
            "thresholdP10": 83.16,
            "thresholdP20": 87.68
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 101.6,
            "accumNorm": 142.46,
            "thresholdP10": 84.65,
            "thresholdP20": 93.61
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 103.9,
            "accumNorm": 142.16,
            "thresholdP10": 89.1,
            "thresholdP20": 97.92
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 105.8,
            "accumNorm": 138.26,
            "thresholdP10": 93.22,
            "thresholdP20": 104.06
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 107.9,
            "accumNorm": 141.43,
            "thresholdP10": 91.72,
            "thresholdP20": 105.76
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 111.5,
            "accumNorm": 141.78,
            "thresholdP10": 93.08,
            "thresholdP20": 105.77
          }
        ]
      },
      "90": {
        "accumObs": 177.5,
        "accumNorm": 194.6,
        "anomalyPct": -8.8,
        "percentile": 34.1,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 79.3,
          "correlacionVentana": 0.952,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0,
            "accumNorm": 29.16,
            "thresholdP10": 9.96,
            "thresholdP20": 15.12
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.1,
            "accumNorm": 29.37,
            "thresholdP10": 9.96,
            "thresholdP20": 15.13
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.1,
            "accumNorm": 29.58,
            "thresholdP10": 10.61,
            "thresholdP20": 15.16
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.1,
            "accumNorm": 33.57,
            "thresholdP10": 10.93,
            "thresholdP20": 17.76
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 0.2,
            "accumNorm": 38.42,
            "thresholdP10": 10.96,
            "thresholdP20": 18.57
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 4.2,
            "accumNorm": 41.85,
            "thresholdP10": 11.67,
            "thresholdP20": 20.64
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 6.9,
            "accumNorm": 42.89,
            "thresholdP10": 12.69,
            "thresholdP20": 20.75
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 21.2,
            "accumNorm": 43.22,
            "thresholdP10": 12.67,
            "thresholdP20": 20.76
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 21.2,
            "accumNorm": 44.7,
            "thresholdP10": 13.28,
            "thresholdP20": 20.93
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 21.2,
            "accumNorm": 49.6,
            "thresholdP10": 16.33,
            "thresholdP20": 24.01
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 21.3,
            "accumNorm": 53.02,
            "thresholdP10": 16.47,
            "thresholdP20": 23.99
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 23,
            "accumNorm": 54.71,
            "thresholdP10": 16.62,
            "thresholdP20": 23.98
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 25.9,
            "accumNorm": 56.04,
            "thresholdP10": 16.64,
            "thresholdP20": 23.92
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 26.6,
            "accumNorm": 57.34,
            "thresholdP10": 16.65,
            "thresholdP20": 24.29
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 33.5,
            "accumNorm": 59.03,
            "thresholdP10": 17.85,
            "thresholdP20": 25
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 47.5,
            "accumNorm": 60.03,
            "thresholdP10": 19.74,
            "thresholdP20": 26.87
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 49.5,
            "accumNorm": 61.23,
            "thresholdP10": 22.39,
            "thresholdP20": 26.86
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 49.6,
            "accumNorm": 65.65,
            "thresholdP10": 23.46,
            "thresholdP20": 27.44
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 49.6,
            "accumNorm": 66.86,
            "thresholdP10": 25.53,
            "thresholdP20": 28.4
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 49.6,
            "accumNorm": 67.47,
            "thresholdP10": 27.05,
            "thresholdP20": 29.33
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 50.2,
            "accumNorm": 68.27,
            "thresholdP10": 27.47,
            "thresholdP20": 30.14
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 51.6,
            "accumNorm": 69.33,
            "thresholdP10": 28.24,
            "thresholdP20": 31.24
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 53.8,
            "accumNorm": 69.4,
            "thresholdP10": 28.54,
            "thresholdP20": 31.43
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 54.7,
            "accumNorm": 69.56,
            "thresholdP10": 28.55,
            "thresholdP20": 37.9
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 54.7,
            "accumNorm": 71.17,
            "thresholdP10": 28.48,
            "thresholdP20": 37.9
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 58.4,
            "accumNorm": 71.42,
            "thresholdP10": 29.2,
            "thresholdP20": 38.77
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 59.3,
            "accumNorm": 72.27,
            "thresholdP10": 31.38,
            "thresholdP20": 43.62
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 60,
            "accumNorm": 77.17,
            "thresholdP10": 36.57,
            "thresholdP20": 44.21
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 61.9,
            "accumNorm": 78.79,
            "thresholdP10": 39.82,
            "thresholdP20": 44.24
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 66,
            "accumNorm": 82.16,
            "thresholdP10": 41.67,
            "thresholdP20": 54.99
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 66,
            "accumNorm": 82.15,
            "thresholdP10": 41.93,
            "thresholdP20": 58.84
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 66,
            "accumNorm": 85.82,
            "thresholdP10": 43,
            "thresholdP20": 59.54
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 66,
            "accumNorm": 87.16,
            "thresholdP10": 45.45,
            "thresholdP20": 61.37
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 66,
            "accumNorm": 88.11,
            "thresholdP10": 46.12,
            "thresholdP20": 61.47
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 66.2,
            "accumNorm": 88.11,
            "thresholdP10": 48.5,
            "thresholdP20": 61.5
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 66.6,
            "accumNorm": 94.35,
            "thresholdP10": 48.53,
            "thresholdP20": 62.35
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 67.4,
            "accumNorm": 97.4,
            "thresholdP10": 51.54,
            "thresholdP20": 62.49
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 69.9,
            "accumNorm": 101.25,
            "thresholdP10": 51.54,
            "thresholdP20": 65
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 72.2,
            "accumNorm": 101.99,
            "thresholdP10": 51.54,
            "thresholdP20": 65.46
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 72.8,
            "accumNorm": 103.22,
            "thresholdP10": 51.67,
            "thresholdP20": 65.95
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 72.8,
            "accumNorm": 102.78,
            "thresholdP10": 51.72,
            "thresholdP20": 69.89
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 76.6,
            "accumNorm": 102.75,
            "thresholdP10": 55.19,
            "thresholdP20": 70.91
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 76.6,
            "accumNorm": 102.76,
            "thresholdP10": 62.04,
            "thresholdP20": 71.15
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 76.6,
            "accumNorm": 102.04,
            "thresholdP10": 64.36,
            "thresholdP20": 72.48
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 76.6,
            "accumNorm": 102.58,
            "thresholdP10": 64.54,
            "thresholdP20": 73.43
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 77.8,
            "accumNorm": 102.39,
            "thresholdP10": 71.58,
            "thresholdP20": 77.12
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 79.6,
            "accumNorm": 102.11,
            "thresholdP10": 71.64,
            "thresholdP20": 78.46
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 79.8,
            "accumNorm": 103.87,
            "thresholdP10": 72.11,
            "thresholdP20": 83.27
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 79.8,
            "accumNorm": 104.05,
            "thresholdP10": 75.51,
            "thresholdP20": 85.57
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 79.8,
            "accumNorm": 106.54,
            "thresholdP10": 76.08,
            "thresholdP20": 88.01
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 79.8,
            "accumNorm": 108.07,
            "thresholdP10": 81.84,
            "thresholdP20": 89.95
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 81.4,
            "accumNorm": 111.26,
            "thresholdP10": 82.78,
            "thresholdP20": 89.88
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 81.6,
            "accumNorm": 111.27,
            "thresholdP10": 82.98,
            "thresholdP20": 89.88
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 83.4,
            "accumNorm": 113.24,
            "thresholdP10": 82.86,
            "thresholdP20": 89.81
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 83.4,
            "accumNorm": 113.6,
            "thresholdP10": 83.38,
            "thresholdP20": 92.13
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 84.2,
            "accumNorm": 115.53,
            "thresholdP10": 83.15,
            "thresholdP20": 93.44
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 86.5,
            "accumNorm": 116.66,
            "thresholdP10": 82.84,
            "thresholdP20": 94.39
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 91.3,
            "accumNorm": 116.16,
            "thresholdP10": 82.85,
            "thresholdP20": 95.35
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 91.3,
            "accumNorm": 120.1,
            "thresholdP10": 84.07,
            "thresholdP20": 99.49
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 91.5,
            "accumNorm": 118.31,
            "thresholdP10": 86.5,
            "thresholdP20": 100.58
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 93.8,
            "accumNorm": 118.57,
            "thresholdP10": 90.27,
            "thresholdP20": 100.54
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 104.6,
            "accumNorm": 119.39,
            "thresholdP10": 90.85,
            "thresholdP20": 101.56
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 115.8,
            "accumNorm": 122.99,
            "thresholdP10": 92.35,
            "thresholdP20": 101.69
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 115.9,
            "accumNorm": 123.01,
            "thresholdP10": 92.39,
            "thresholdP20": 102.18
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 115.9,
            "accumNorm": 125.5,
            "thresholdP10": 92.54,
            "thresholdP20": 102.78
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 115.9,
            "accumNorm": 126.95,
            "thresholdP10": 91.64,
            "thresholdP20": 104.45
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 115.9,
            "accumNorm": 129.32,
            "thresholdP10": 90.44,
            "thresholdP20": 104.27
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 115.9,
            "accumNorm": 132.21,
            "thresholdP10": 92.09,
            "thresholdP20": 105.8
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 115.9,
            "accumNorm": 136.17,
            "thresholdP10": 91.76,
            "thresholdP20": 109.79
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 116.4,
            "accumNorm": 138.53,
            "thresholdP10": 91.83,
            "thresholdP20": 109.58
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 116.4,
            "accumNorm": 142.06,
            "thresholdP10": 96.46,
            "thresholdP20": 113.08
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 116.4,
            "accumNorm": 141.91,
            "thresholdP10": 98.99,
            "thresholdP20": 115.34
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 116.4,
            "accumNorm": 143.67,
            "thresholdP10": 100.62,
            "thresholdP20": 114.34
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 116.5,
            "accumNorm": 143.7,
            "thresholdP10": 100.64,
            "thresholdP20": 124.91
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 122.8,
            "accumNorm": 146.22,
            "thresholdP10": 101.7,
            "thresholdP20": 127.24
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 124.4,
            "accumNorm": 147.1,
            "thresholdP10": 102.9,
            "thresholdP20": 126.97
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 126.7,
            "accumNorm": 149.16,
            "thresholdP10": 103.09,
            "thresholdP20": 129.92
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 134.5,
            "accumNorm": 150.93,
            "thresholdP10": 103.22,
            "thresholdP20": 130.22
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 136.4,
            "accumNorm": 152.2,
            "thresholdP10": 107.04,
            "thresholdP20": 130.66
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 138,
            "accumNorm": 151.94,
            "thresholdP10": 115.8,
            "thresholdP20": 130.85
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 138,
            "accumNorm": 156.35,
            "thresholdP10": 117.93,
            "thresholdP20": 129.03
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 138,
            "accumNorm": 161.75,
            "thresholdP10": 120.59,
            "thresholdP20": 131.64
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 138.9,
            "accumNorm": 168.04,
            "thresholdP10": 120.4,
            "thresholdP20": 131.66
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 151.1,
            "accumNorm": 170.33,
            "thresholdP10": 118.52,
            "thresholdP20": 130.8
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 158.8,
            "accumNorm": 174.24,
            "thresholdP10": 121.63,
            "thresholdP20": 125.02
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 167.6,
            "accumNorm": 178.47,
            "thresholdP10": 125.18,
            "thresholdP20": 128.32
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 169.9,
            "accumNorm": 182.69,
            "thresholdP10": 127.38,
            "thresholdP20": 135.26
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 171.8,
            "accumNorm": 188.73,
            "thresholdP10": 132.85,
            "thresholdP20": 141
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 173.8,
            "accumNorm": 192.84,
            "thresholdP10": 137.08,
            "thresholdP20": 146.38
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 177.5,
            "accumNorm": 194.64,
            "thresholdP10": 138.05,
            "thresholdP20": 147.56
          }
        ]
      }
    }
  },
  {
    "id": "asillo",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "AZANGARO",
    "distrito": "ASILLO",
    "lat": -14.7928,
    "lon": -70.3561,
    "altitud": 3913,
    "svgX": 435.2,
    "svgY": 315.1,
    "celdaPisco": {
      "lat": -14.75,
      "lon": -70.35,
      "distKm": 4.8,
      "latIdx": 167,
      "lonIdx": 110
    },
    "windows": {
      "30": {
        "accumObs": 86.3,
        "accumNorm": 110.7,
        "anomalyPct": -22.1,
        "percentile": 24.9,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 80.1,
          "correlacionVentana": 0.913,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 4.7,
            "accumNorm": 47.71,
            "thresholdP10": 17.46,
            "thresholdP20": 28.44
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 7.3,
            "accumNorm": 45.24,
            "thresholdP10": 16.33,
            "thresholdP20": 28.7
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 21.1,
            "accumNorm": 47.31,
            "thresholdP10": 25.39,
            "thresholdP20": 29.15
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 25.8,
            "accumNorm": 50.34,
            "thresholdP10": 27.04,
            "thresholdP20": 29.12
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 25.8,
            "accumNorm": 50.54,
            "thresholdP10": 27.33,
            "thresholdP20": 31.62
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 25.8,
            "accumNorm": 51.86,
            "thresholdP10": 28.28,
            "thresholdP20": 35.43
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 25.8,
            "accumNorm": 53.97,
            "thresholdP10": 32.73,
            "thresholdP20": 36.36
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 25.8,
            "accumNorm": 58.33,
            "thresholdP10": 28.78,
            "thresholdP20": 37.42
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 25.8,
            "accumNorm": 59.92,
            "thresholdP10": 29.72,
            "thresholdP20": 38.48
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 27.1,
            "accumNorm": 63.44,
            "thresholdP10": 30.55,
            "thresholdP20": 39.63
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 27.3,
            "accumNorm": 63.84,
            "thresholdP10": 33.71,
            "thresholdP20": 40.61
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 27.3,
            "accumNorm": 65.73,
            "thresholdP10": 35.3,
            "thresholdP20": 45.39
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 27.6,
            "accumNorm": 66.19,
            "thresholdP10": 37.3,
            "thresholdP20": 47.26
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 28,
            "accumNorm": 71.68,
            "thresholdP10": 37.98,
            "thresholdP20": 46.53
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 31.2,
            "accumNorm": 71.07,
            "thresholdP10": 39.17,
            "thresholdP20": 45.81
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 36.6,
            "accumNorm": 75.02,
            "thresholdP10": 44.74,
            "thresholdP20": 49.56
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 45.9,
            "accumNorm": 78.1,
            "thresholdP10": 39.82,
            "thresholdP20": 53.44
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 50.7,
            "accumNorm": 79.16,
            "thresholdP10": 39.62,
            "thresholdP20": 53.82
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 52.2,
            "accumNorm": 70.56,
            "thresholdP10": 40.08,
            "thresholdP20": 54.97
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 52.2,
            "accumNorm": 74.36,
            "thresholdP10": 50.91,
            "thresholdP20": 57.46
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 52.2,
            "accumNorm": 81.21,
            "thresholdP10": 47.17,
            "thresholdP20": 57.12
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 52.2,
            "accumNorm": 83.01,
            "thresholdP10": 55.76,
            "thresholdP20": 60.1
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 52.8,
            "accumNorm": 87.84,
            "thresholdP10": 57.56,
            "thresholdP20": 64.82
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 56.6,
            "accumNorm": 93.75,
            "thresholdP10": 59.97,
            "thresholdP20": 65.38
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 68.1,
            "accumNorm": 98.25,
            "thresholdP10": 63.77,
            "thresholdP20": 67.61
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 71.7,
            "accumNorm": 100.64,
            "thresholdP10": 61.84,
            "thresholdP20": 74.68
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 72.5,
            "accumNorm": 105.94,
            "thresholdP10": 66.25,
            "thresholdP20": 79.94
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 74.4,
            "accumNorm": 110.86,
            "thresholdP10": 70.58,
            "thresholdP20": 77.52
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 75.9,
            "accumNorm": 114.28,
            "thresholdP10": 70.88,
            "thresholdP20": 80.02
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 86.3,
            "accumNorm": 110.72,
            "thresholdP10": 68.39,
            "thresholdP20": 82.77
          }
        ]
      },
      "60": {
        "accumObs": 105.4,
        "accumNorm": 162.8,
        "anomalyPct": -35.2,
        "percentile": 4,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 80.1,
          "correlacionVentana": 0.943,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.2,
            "accumNorm": 65.65,
            "thresholdP10": 29.19,
            "thresholdP20": 41.51
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0.2,
            "accumNorm": 65.49,
            "thresholdP10": 29.19,
            "thresholdP20": 42.44
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0.2,
            "accumNorm": 66.2,
            "thresholdP10": 30.44,
            "thresholdP20": 42.43
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0.2,
            "accumNorm": 68.46,
            "thresholdP10": 35.71,
            "thresholdP20": 46.79
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0.2,
            "accumNorm": 69.43,
            "thresholdP10": 35.92,
            "thresholdP20": 47.17
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 0.5,
            "accumNorm": 70.85,
            "thresholdP10": 39.3,
            "thresholdP20": 47.19
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 1.6,
            "accumNorm": 73.54,
            "thresholdP10": 38.71,
            "thresholdP20": 47.37
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 7.5,
            "accumNorm": 75.23,
            "thresholdP10": 34.94,
            "thresholdP20": 47.55
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 7.6,
            "accumNorm": 78.07,
            "thresholdP10": 34.64,
            "thresholdP20": 47.55
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 7.6,
            "accumNorm": 77.27,
            "thresholdP10": 34.42,
            "thresholdP20": 47.55
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 7.6,
            "accumNorm": 79.33,
            "thresholdP10": 36.32,
            "thresholdP20": 47.58
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 9.5,
            "accumNorm": 77.89,
            "thresholdP10": 36.47,
            "thresholdP20": 50.75
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 9.5,
            "accumNorm": 80.65,
            "thresholdP10": 36.52,
            "thresholdP20": 57.61
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 9.5,
            "accumNorm": 81.63,
            "thresholdP10": 43.14,
            "thresholdP20": 58.27
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 9.5,
            "accumNorm": 81.74,
            "thresholdP10": 43.14,
            "thresholdP20": 60.34
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 9.7,
            "accumNorm": 80.73,
            "thresholdP10": 43.13,
            "thresholdP20": 61.3
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 10.2,
            "accumNorm": 81.41,
            "thresholdP10": 41.46,
            "thresholdP20": 63.46
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 10.5,
            "accumNorm": 81.43,
            "thresholdP10": 41.54,
            "thresholdP20": 65.3
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 10.5,
            "accumNorm": 83.74,
            "thresholdP10": 46.94,
            "thresholdP20": 65.89
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 10.5,
            "accumNorm": 84.81,
            "thresholdP10": 46.94,
            "thresholdP20": 66.09
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 10.6,
            "accumNorm": 87.55,
            "thresholdP10": 46.76,
            "thresholdP20": 66.39
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 12.5,
            "accumNorm": 87.68,
            "thresholdP10": 46.79,
            "thresholdP20": 66.6
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 17.6,
            "accumNorm": 87.3,
            "thresholdP10": 46.8,
            "thresholdP20": 66.52
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 17.8,
            "accumNorm": 87.42,
            "thresholdP10": 43.38,
            "thresholdP20": 65.5
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 17.8,
            "accumNorm": 89.51,
            "thresholdP10": 44.67,
            "thresholdP20": 67.57
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 18.3,
            "accumNorm": 89.01,
            "thresholdP10": 44.81,
            "thresholdP20": 66.44
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 18.3,
            "accumNorm": 88.86,
            "thresholdP10": 44.84,
            "thresholdP20": 66.53
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 18.9,
            "accumNorm": 89.19,
            "thresholdP10": 44.81,
            "thresholdP20": 66.37
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 18.9,
            "accumNorm": 89.69,
            "thresholdP10": 49.69,
            "thresholdP20": 64.67
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 19.2,
            "accumNorm": 92.66,
            "thresholdP10": 50.41,
            "thresholdP20": 64.88
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 23.9,
            "accumNorm": 96.31,
            "thresholdP10": 51.99,
            "thresholdP20": 66.97
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 26.4,
            "accumNorm": 96.31,
            "thresholdP10": 56.77,
            "thresholdP20": 71.11
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 40.3,
            "accumNorm": 97.86,
            "thresholdP10": 62.29,
            "thresholdP20": 72.49
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 45,
            "accumNorm": 101.92,
            "thresholdP10": 64.82,
            "thresholdP20": 69.85
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 45,
            "accumNorm": 105.26,
            "thresholdP10": 66.05,
            "thresholdP20": 70.36
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 45,
            "accumNorm": 103.31,
            "thresholdP10": 60.49,
            "thresholdP20": 68.52
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 45,
            "accumNorm": 105.12,
            "thresholdP10": 59.66,
            "thresholdP20": 72.91
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 45,
            "accumNorm": 106.27,
            "thresholdP10": 62.81,
            "thresholdP20": 77.05
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 45,
            "accumNorm": 107.32,
            "thresholdP10": 69.13,
            "thresholdP20": 77.88
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 46.3,
            "accumNorm": 104.82,
            "thresholdP10": 71.81,
            "thresholdP20": 81.87
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 46.4,
            "accumNorm": 108.21,
            "thresholdP10": 70.75,
            "thresholdP20": 78.06
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 46.4,
            "accumNorm": 110.33,
            "thresholdP10": 70.6,
            "thresholdP20": 79.57
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 46.8,
            "accumNorm": 107.35,
            "thresholdP10": 74.57,
            "thresholdP20": 82.96
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 47.1,
            "accumNorm": 111.71,
            "thresholdP10": 76.33,
            "thresholdP20": 82.73
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 50.4,
            "accumNorm": 122.48,
            "thresholdP10": 75.06,
            "thresholdP20": 86.26
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 55.8,
            "accumNorm": 120.63,
            "thresholdP10": 78.46,
            "thresholdP20": 85.46
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 65.1,
            "accumNorm": 123.36,
            "thresholdP10": 82.29,
            "thresholdP20": 86.18
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 69.8,
            "accumNorm": 124.86,
            "thresholdP10": 82.54,
            "thresholdP20": 85.88
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 71.3,
            "accumNorm": 126.23,
            "thresholdP10": 74.87,
            "thresholdP20": 88.76
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 71.3,
            "accumNorm": 127.86,
            "thresholdP10": 79.53,
            "thresholdP20": 90.98
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 71.3,
            "accumNorm": 133.15,
            "thresholdP10": 82.18,
            "thresholdP20": 93.25
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 71.4,
            "accumNorm": 139.96,
            "thresholdP10": 92.14,
            "thresholdP20": 95.16
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 72,
            "accumNorm": 142.8,
            "thresholdP10": 93.69,
            "thresholdP20": 100.83
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 75.8,
            "accumNorm": 144.57,
            "thresholdP10": 93.17,
            "thresholdP20": 104.31
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 87.3,
            "accumNorm": 148.33,
            "thresholdP10": 100.98,
            "thresholdP20": 106.08
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 90.8,
            "accumNorm": 149.31,
            "thresholdP10": 101.78,
            "thresholdP20": 111.28
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 91.6,
            "accumNorm": 151.47,
            "thresholdP10": 106.8,
            "thresholdP20": 111.31
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 93.5,
            "accumNorm": 150.29,
            "thresholdP10": 107.04,
            "thresholdP20": 118.47
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 95,
            "accumNorm": 158.68,
            "thresholdP10": 106.77,
            "thresholdP20": 120.88
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 105.4,
            "accumNorm": 162.8,
            "thresholdP10": 111.79,
            "thresholdP20": 117.35
          }
        ]
      },
      "90": {
        "accumObs": 192,
        "accumNorm": 205.5,
        "anomalyPct": -6.6,
        "percentile": 39,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 80.1,
          "correlacionVentana": 0.954,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0,
            "accumNorm": 22.58,
            "thresholdP10": 9.35,
            "thresholdP20": 10.43
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.2,
            "accumNorm": 24.86,
            "thresholdP10": 9.42,
            "thresholdP20": 10.54
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.2,
            "accumNorm": 25.97,
            "thresholdP10": 9.42,
            "thresholdP20": 10.45
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.2,
            "accumNorm": 26.16,
            "thresholdP10": 9.41,
            "thresholdP20": 10.86
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 0.3,
            "accumNorm": 28.15,
            "thresholdP10": 9.33,
            "thresholdP20": 11.49
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 4,
            "accumNorm": 28.19,
            "thresholdP10": 10.67,
            "thresholdP20": 13.91
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 7.1,
            "accumNorm": 32.04,
            "thresholdP10": 10.67,
            "thresholdP20": 17.88
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 16.9,
            "accumNorm": 32.36,
            "thresholdP10": 11.61,
            "thresholdP20": 17.86
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 16.9,
            "accumNorm": 37.03,
            "thresholdP10": 11.64,
            "thresholdP20": 19.33
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 16.9,
            "accumNorm": 37.6,
            "thresholdP10": 15.49,
            "thresholdP20": 23.34
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 17,
            "accumNorm": 40.17,
            "thresholdP10": 17.09,
            "thresholdP20": 23.73
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 17.5,
            "accumNorm": 40.28,
            "thresholdP10": 18.59,
            "thresholdP20": 23.83
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 18.4,
            "accumNorm": 41.75,
            "thresholdP10": 19.12,
            "thresholdP20": 24.12
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 20.6,
            "accumNorm": 43.23,
            "thresholdP10": 19.51,
            "thresholdP20": 24.21
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 55.5,
            "accumNorm": 45.68,
            "thresholdP10": 20.69,
            "thresholdP20": 25.3
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 58.7,
            "accumNorm": 48.73,
            "thresholdP10": 23.42,
            "thresholdP20": 26.44
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 58.7,
            "accumNorm": 50.1,
            "thresholdP10": 23.94,
            "thresholdP20": 26.8
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 59,
            "accumNorm": 53.24,
            "thresholdP10": 24.23,
            "thresholdP20": 26.87
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 59,
            "accumNorm": 53.43,
            "thresholdP10": 25.44,
            "thresholdP20": 27.55
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 59,
            "accumNorm": 54.31,
            "thresholdP10": 25.8,
            "thresholdP20": 27.57
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 59.1,
            "accumNorm": 54.34,
            "thresholdP10": 26.99,
            "thresholdP20": 28.93
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 69.9,
            "accumNorm": 59.19,
            "thresholdP10": 27.6,
            "thresholdP20": 29.82
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 73.1,
            "accumNorm": 59.62,
            "thresholdP10": 27.78,
            "thresholdP20": 30.32
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 73.1,
            "accumNorm": 62.16,
            "thresholdP10": 28.92,
            "thresholdP20": 31.3
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 73.1,
            "accumNorm": 64.19,
            "thresholdP10": 28.92,
            "thresholdP20": 31.35
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 73.1,
            "accumNorm": 67.7,
            "thresholdP10": 29.42,
            "thresholdP20": 32.79
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 81.5,
            "accumNorm": 70.74,
            "thresholdP10": 29.63,
            "thresholdP20": 34.09
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 85.6,
            "accumNorm": 70.76,
            "thresholdP10": 31.15,
            "thresholdP20": 39.37
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 85.8,
            "accumNorm": 72.24,
            "thresholdP10": 31.17,
            "thresholdP20": 43.98
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 86.6,
            "accumNorm": 76,
            "thresholdP10": 31.12,
            "thresholdP20": 45.68
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 86.8,
            "accumNorm": 77.12,
            "thresholdP10": 31.31,
            "thresholdP20": 46.14
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 86.8,
            "accumNorm": 78.34,
            "thresholdP10": 31.22,
            "thresholdP20": 46.83
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 86.8,
            "accumNorm": 78.08,
            "thresholdP10": 31.3,
            "thresholdP20": 46.79
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 86.8,
            "accumNorm": 79.47,
            "thresholdP10": 38.24,
            "thresholdP20": 49.71
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 86.8,
            "accumNorm": 81.11,
            "thresholdP10": 38.47,
            "thresholdP20": 50.84
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 87.1,
            "accumNorm": 84.02,
            "thresholdP10": 42.34,
            "thresholdP20": 52.05
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 88.2,
            "accumNorm": 86.43,
            "thresholdP10": 43.04,
            "thresholdP20": 51.25
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 94.1,
            "accumNorm": 87.5,
            "thresholdP10": 43.04,
            "thresholdP20": 51.56
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 94.2,
            "accumNorm": 89.69,
            "thresholdP10": 43.15,
            "thresholdP20": 51.56
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 94.2,
            "accumNorm": 90.44,
            "thresholdP10": 43.15,
            "thresholdP20": 52.4
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 94.2,
            "accumNorm": 92.28,
            "thresholdP10": 43.2,
            "thresholdP20": 56.9
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 96.1,
            "accumNorm": 92.93,
            "thresholdP10": 43.08,
            "thresholdP20": 60.22
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 96.1,
            "accumNorm": 93.55,
            "thresholdP10": 44.05,
            "thresholdP20": 60.65
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 96.1,
            "accumNorm": 94.15,
            "thresholdP10": 45.93,
            "thresholdP20": 61.97
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 96.1,
            "accumNorm": 95.13,
            "thresholdP10": 45.94,
            "thresholdP20": 66.73
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 96.4,
            "accumNorm": 96.42,
            "thresholdP10": 46.02,
            "thresholdP20": 67.87
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 96.8,
            "accumNorm": 96.13,
            "thresholdP10": 46.21,
            "thresholdP20": 73.66
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 97.1,
            "accumNorm": 96.47,
            "thresholdP10": 46.51,
            "thresholdP20": 74.96
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 97.1,
            "accumNorm": 97.94,
            "thresholdP10": 52.93,
            "thresholdP20": 75.87
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 97.1,
            "accumNorm": 99.13,
            "thresholdP10": 52.93,
            "thresholdP20": 81.51
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 97.2,
            "accumNorm": 104.58,
            "thresholdP10": 52.88,
            "thresholdP20": 79.01
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 99.1,
            "accumNorm": 104.56,
            "thresholdP10": 52.98,
            "thresholdP20": 79.01
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 104.2,
            "accumNorm": 104.56,
            "thresholdP10": 53.46,
            "thresholdP20": 79.13
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 104.4,
            "accumNorm": 104.97,
            "thresholdP10": 52.41,
            "thresholdP20": 79.01
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 104.4,
            "accumNorm": 104.94,
            "thresholdP10": 53.24,
            "thresholdP20": 80.75
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 104.9,
            "accumNorm": 106.5,
            "thresholdP10": 54.31,
            "thresholdP20": 81.42
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 104.9,
            "accumNorm": 108.45,
            "thresholdP10": 54.66,
            "thresholdP20": 84.64
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 105.5,
            "accumNorm": 108.29,
            "thresholdP10": 54.68,
            "thresholdP20": 88.49
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 105.5,
            "accumNorm": 107.55,
            "thresholdP10": 54.87,
            "thresholdP20": 89.07
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 105.8,
            "accumNorm": 108.87,
            "thresholdP10": 62.95,
            "thresholdP20": 90.87
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 110.5,
            "accumNorm": 109.12,
            "thresholdP10": 66.08,
            "thresholdP20": 92.12
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 113.1,
            "accumNorm": 112.87,
            "thresholdP10": 72.53,
            "thresholdP20": 93.71
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 126.9,
            "accumNorm": 117.45,
            "thresholdP10": 73.46,
            "thresholdP20": 95.85
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 131.6,
            "accumNorm": 120.76,
            "thresholdP10": 76.19,
            "thresholdP20": 99.1
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 131.6,
            "accumNorm": 122.63,
            "thresholdP10": 76.83,
            "thresholdP20": 99.93
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 131.6,
            "accumNorm": 124.26,
            "thresholdP10": 76.82,
            "thresholdP20": 100.83
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 131.6,
            "accumNorm": 127.08,
            "thresholdP10": 80.86,
            "thresholdP20": 103.65
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 131.6,
            "accumNorm": 132.44,
            "thresholdP10": 82.68,
            "thresholdP20": 104.21
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 131.6,
            "accumNorm": 132.46,
            "thresholdP10": 89.14,
            "thresholdP20": 104.88
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 132.9,
            "accumNorm": 131.68,
            "thresholdP10": 92.03,
            "thresholdP20": 104.41
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 133,
            "accumNorm": 131.94,
            "thresholdP10": 94.19,
            "thresholdP20": 113.88
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 133,
            "accumNorm": 134.7,
            "thresholdP10": 100.08,
            "thresholdP20": 116.96
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 133.4,
            "accumNorm": 139.18,
            "thresholdP10": 104.18,
            "thresholdP20": 121.83
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 133.7,
            "accumNorm": 145.77,
            "thresholdP10": 105.11,
            "thresholdP20": 122.08
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 137,
            "accumNorm": 148.04,
            "thresholdP10": 112.14,
            "thresholdP20": 119.46
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 142.4,
            "accumNorm": 154.79,
            "thresholdP10": 113.69,
            "thresholdP20": 125.92
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 151.7,
            "accumNorm": 158.71,
            "thresholdP10": 115.7,
            "thresholdP20": 129.88
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 156.4,
            "accumNorm": 159.43,
            "thresholdP10": 116.12,
            "thresholdP20": 129.92
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 157.9,
            "accumNorm": 165.52,
            "thresholdP10": 118.82,
            "thresholdP20": 130.3
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 157.9,
            "accumNorm": 168.59,
            "thresholdP10": 123.79,
            "thresholdP20": 130.52
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 157.9,
            "accumNorm": 170.98,
            "thresholdP10": 127.87,
            "thresholdP20": 136.78
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 158,
            "accumNorm": 172.91,
            "thresholdP10": 127.54,
            "thresholdP20": 142.56
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 158.6,
            "accumNorm": 177.95,
            "thresholdP10": 127.73,
            "thresholdP20": 147.39
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 162.4,
            "accumNorm": 182.78,
            "thresholdP10": 131.8,
            "thresholdP20": 148.92
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 173.9,
            "accumNorm": 190.29,
            "thresholdP10": 140.07,
            "thresholdP20": 149.54
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 177.4,
            "accumNorm": 196.62,
            "thresholdP10": 139.5,
            "thresholdP20": 149.89
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 178.3,
            "accumNorm": 197.59,
            "thresholdP10": 143.53,
            "thresholdP20": 155.78
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 180.1,
            "accumNorm": 205.06,
            "thresholdP10": 148.18,
            "thresholdP20": 158.53
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 181.6,
            "accumNorm": 207.76,
            "thresholdP10": 152.37,
            "thresholdP20": 158.96
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 192,
            "accumNorm": 205.51,
            "thresholdP10": 152.93,
            "thresholdP20": 163.42
          }
        ]
      }
    }
  },
  {
    "id": "ayaviri",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "MELGAR",
    "distrito": "AYAVIRI",
    "lat": -14.88194,
    "lon": -70.59,
    "altitud": 3907,
    "svgX": 409.4,
    "svgY": 322.5,
    "celdaPisco": {
      "lat": -14.85,
      "lon": -70.55,
      "distKm": 5.58,
      "latIdx": 168,
      "lonIdx": 108
    },
    "windows": {
      "30": {
        "accumObs": 54.6,
        "accumNorm": 96.1,
        "anomalyPct": -43.2,
        "percentile": 6.8,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 82,
          "correlacionVentana": 0.926,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 0.3,
            "accumNorm": 58.89,
            "thresholdP10": 23.87,
            "thresholdP20": 27.34
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 7.8,
            "accumNorm": 60.15,
            "thresholdP10": 23.76,
            "thresholdP20": 25.81
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 22.6,
            "accumNorm": 61.24,
            "thresholdP10": 23.38,
            "thresholdP20": 28.02
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 22.7,
            "accumNorm": 59.16,
            "thresholdP10": 25.49,
            "thresholdP20": 28.66
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 22.7,
            "accumNorm": 58.21,
            "thresholdP10": 25.81,
            "thresholdP20": 28.68
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 22.7,
            "accumNorm": 58.55,
            "thresholdP10": 26.21,
            "thresholdP20": 28.74
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 22.7,
            "accumNorm": 57.32,
            "thresholdP10": 28.05,
            "thresholdP20": 32.99
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 22.7,
            "accumNorm": 61.17,
            "thresholdP10": 28.77,
            "thresholdP20": 33.8
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 22.7,
            "accumNorm": 60.52,
            "thresholdP10": 32.4,
            "thresholdP20": 35.34
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 23.4,
            "accumNorm": 60.42,
            "thresholdP10": 33.05,
            "thresholdP20": 36.4
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 23.4,
            "accumNorm": 60.18,
            "thresholdP10": 36.3,
            "thresholdP20": 40.48
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 23.4,
            "accumNorm": 61.96,
            "thresholdP10": 36.65,
            "thresholdP20": 40.58
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 23.4,
            "accumNorm": 61.34,
            "thresholdP10": 35.96,
            "thresholdP20": 41.18
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 23.5,
            "accumNorm": 65.84,
            "thresholdP10": 35.6,
            "thresholdP20": 43.16
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 24.3,
            "accumNorm": 66.64,
            "thresholdP10": 36,
            "thresholdP20": 42.79
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 34,
            "accumNorm": 66.38,
            "thresholdP10": 37.34,
            "thresholdP20": 44.29
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 34.3,
            "accumNorm": 76.62,
            "thresholdP10": 37.58,
            "thresholdP20": 43.83
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 35.3,
            "accumNorm": 75.28,
            "thresholdP10": 37.87,
            "thresholdP20": 43.91
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 35.8,
            "accumNorm": 74.35,
            "thresholdP10": 38.39,
            "thresholdP20": 45.37
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 35.8,
            "accumNorm": 81.23,
            "thresholdP10": 38.79,
            "thresholdP20": 41.47
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 35.8,
            "accumNorm": 82.27,
            "thresholdP10": 38.78,
            "thresholdP20": 42.66
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 35.8,
            "accumNorm": 86.99,
            "thresholdP10": 39.13,
            "thresholdP20": 45.53
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 35.8,
            "accumNorm": 87.78,
            "thresholdP10": 39.23,
            "thresholdP20": 49.26
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 36.5,
            "accumNorm": 84.34,
            "thresholdP10": 39.95,
            "thresholdP20": 50.53
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 40.6,
            "accumNorm": 87.72,
            "thresholdP10": 44.21,
            "thresholdP20": 50.52
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 46.9,
            "accumNorm": 91.16,
            "thresholdP10": 48.77,
            "thresholdP20": 57.94
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 46.9,
            "accumNorm": 94.68,
            "thresholdP10": 56.17,
            "thresholdP20": 59.94
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 47.4,
            "accumNorm": 94.77,
            "thresholdP10": 54.87,
            "thresholdP20": 61.1
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 48.3,
            "accumNorm": 96.86,
            "thresholdP10": 56.15,
            "thresholdP20": 68.06
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 54.6,
            "accumNorm": 96.07,
            "thresholdP10": 59.16,
            "thresholdP20": 69.23
          }
        ]
      },
      "60": {
        "accumObs": 82.9,
        "accumNorm": 158.1,
        "anomalyPct": -47.6,
        "percentile": 1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 82,
          "correlacionVentana": 0.951,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 59.49,
            "thresholdP10": 31.07,
            "thresholdP20": 43.72
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0,
            "accumNorm": 61.15,
            "thresholdP10": 31.32,
            "thresholdP20": 46.08
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0,
            "accumNorm": 61.58,
            "thresholdP10": 32.3,
            "thresholdP20": 46.06
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0,
            "accumNorm": 61.82,
            "thresholdP10": 32.77,
            "thresholdP20": 46.01
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0,
            "accumNorm": 65.16,
            "thresholdP10": 33.52,
            "thresholdP20": 46
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 0.6,
            "accumNorm": 68.67,
            "thresholdP10": 33.57,
            "thresholdP20": 46
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 1.7,
            "accumNorm": 68.55,
            "thresholdP10": 33.75,
            "thresholdP20": 45.99
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 2.3,
            "accumNorm": 69.79,
            "thresholdP10": 36.71,
            "thresholdP20": 45.94
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 5.3,
            "accumNorm": 68.99,
            "thresholdP10": 42.33,
            "thresholdP20": 46.08
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 5.3,
            "accumNorm": 75.48,
            "thresholdP10": 42.59,
            "thresholdP20": 47.11
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 6.1,
            "accumNorm": 80.19,
            "thresholdP10": 44.28,
            "thresholdP20": 47.4
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 10.4,
            "accumNorm": 80.68,
            "thresholdP10": 44.61,
            "thresholdP20": 53.93
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 15.5,
            "accumNorm": 84.01,
            "thresholdP10": 45.23,
            "thresholdP20": 57.71
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 15.5,
            "accumNorm": 85.18,
            "thresholdP10": 47.14,
            "thresholdP20": 58.2
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 15.5,
            "accumNorm": 85.62,
            "thresholdP10": 48.79,
            "thresholdP20": 60.47
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 18,
            "accumNorm": 85.96,
            "thresholdP10": 48.38,
            "thresholdP20": 60.05
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 18.2,
            "accumNorm": 88.13,
            "thresholdP10": 51.97,
            "thresholdP20": 59.56
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 18.2,
            "accumNorm": 88.95,
            "thresholdP10": 57.72,
            "thresholdP20": 61.02
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 18.2,
            "accumNorm": 88.61,
            "thresholdP10": 59.8,
            "thresholdP20": 66.11
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 18.2,
            "accumNorm": 91.32,
            "thresholdP10": 60.65,
            "thresholdP20": 69.16
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 19.3,
            "accumNorm": 97.65,
            "thresholdP10": 60.74,
            "thresholdP20": 74.19
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 20.7,
            "accumNorm": 98.13,
            "thresholdP10": 60.3,
            "thresholdP20": 72.66
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 20.7,
            "accumNorm": 97.45,
            "thresholdP10": 60.76,
            "thresholdP20": 72.53
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 24,
            "accumNorm": 97.24,
            "thresholdP10": 60.41,
            "thresholdP20": 72.53
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 25.6,
            "accumNorm": 95.45,
            "thresholdP10": 60.06,
            "thresholdP20": 76.77
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 26.8,
            "accumNorm": 92.74,
            "thresholdP10": 59.3,
            "thresholdP20": 76.56
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 26.9,
            "accumNorm": 92.65,
            "thresholdP10": 59.53,
            "thresholdP20": 75.82
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 27.7,
            "accumNorm": 94.78,
            "thresholdP10": 59.29,
            "thresholdP20": 76.17
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 27.7,
            "accumNorm": 96.06,
            "thresholdP10": 58.96,
            "thresholdP20": 74.96
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 28.4,
            "accumNorm": 99.09,
            "thresholdP10": 58.71,
            "thresholdP20": 75.11
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 28.7,
            "accumNorm": 100.38,
            "thresholdP10": 60.95,
            "thresholdP20": 76.42
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 36.1,
            "accumNorm": 101.32,
            "thresholdP10": 63.39,
            "thresholdP20": 76.92
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 51,
            "accumNorm": 99.87,
            "thresholdP10": 63.47,
            "thresholdP20": 76.35
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 51,
            "accumNorm": 100.32,
            "thresholdP10": 62.65,
            "thresholdP20": 79.36
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 51,
            "accumNorm": 96.98,
            "thresholdP10": 63.5,
            "thresholdP20": 79.74
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 51,
            "accumNorm": 101.21,
            "thresholdP10": 63.06,
            "thresholdP20": 80.32
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 51,
            "accumNorm": 105.73,
            "thresholdP10": 62.87,
            "thresholdP20": 78.48
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 51,
            "accumNorm": 107.53,
            "thresholdP10": 71.2,
            "thresholdP20": 80.35
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 51,
            "accumNorm": 107.74,
            "thresholdP10": 69.12,
            "thresholdP20": 80.41
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 51.8,
            "accumNorm": 102.45,
            "thresholdP10": 69.87,
            "thresholdP20": 81.02
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 51.8,
            "accumNorm": 109.48,
            "thresholdP10": 71.08,
            "thresholdP20": 82.93
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 51.8,
            "accumNorm": 108.9,
            "thresholdP10": 73.42,
            "thresholdP20": 83.93
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 51.8,
            "accumNorm": 111.14,
            "thresholdP10": 72.6,
            "thresholdP20": 83.76
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 51.9,
            "accumNorm": 117.01,
            "thresholdP10": 70.71,
            "thresholdP20": 83.1
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 52.7,
            "accumNorm": 118.86,
            "thresholdP10": 72.6,
            "thresholdP20": 78.66
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 62.4,
            "accumNorm": 118.01,
            "thresholdP10": 69.78,
            "thresholdP20": 80.81
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 62.7,
            "accumNorm": 135.94,
            "thresholdP10": 69.32,
            "thresholdP20": 78.25
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 63.7,
            "accumNorm": 134.61,
            "thresholdP10": 67.31,
            "thresholdP20": 78.57
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 64.2,
            "accumNorm": 136.69,
            "thresholdP10": 67.64,
            "thresholdP20": 78.68
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 64.2,
            "accumNorm": 137.19,
            "thresholdP10": 67.2,
            "thresholdP20": 77.29
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 64.2,
            "accumNorm": 139.04,
            "thresholdP10": 71.96,
            "thresholdP20": 75.49
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 64.2,
            "accumNorm": 140.53,
            "thresholdP10": 73.32,
            "thresholdP20": 83.57
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 64.2,
            "accumNorm": 141.39,
            "thresholdP10": 73.47,
            "thresholdP20": 84.15
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 64.9,
            "accumNorm": 144.14,
            "thresholdP10": 74.18,
            "thresholdP20": 86.83
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 68.9,
            "accumNorm": 146.37,
            "thresholdP10": 74.8,
            "thresholdP20": 79.66
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 75.2,
            "accumNorm": 145.33,
            "thresholdP10": 76.76,
            "thresholdP20": 85.78
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 75.3,
            "accumNorm": 148.9,
            "thresholdP10": 82.7,
            "thresholdP20": 93.58
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 75.8,
            "accumNorm": 148.64,
            "thresholdP10": 91.69,
            "thresholdP20": 97.11
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 76.7,
            "accumNorm": 152.08,
            "thresholdP10": 92.44,
            "thresholdP20": 102.05
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 82.9,
            "accumNorm": 158.1,
            "thresholdP10": 98.94,
            "thresholdP20": 104.13
          }
        ]
      },
      "90": {
        "accumObs": 150.2,
        "accumNorm": 212.8,
        "anomalyPct": -29.4,
        "percentile": 19,
        "catId": "DEFICIT_SEVERO",
        "catLabel": "Déficit Severo",
        "catColor": "#ea580c",
        "catBg": "#ffedd5",
        "catBorder": "#fdba74",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 82,
          "correlacionVentana": 0.959,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 1.5,
            "accumNorm": 25.55,
            "thresholdP10": 6.04,
            "thresholdP20": 10.43
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 1.6,
            "accumNorm": 25.63,
            "thresholdP10": 6.11,
            "thresholdP20": 10.6
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 1.6,
            "accumNorm": 25.26,
            "thresholdP10": 5.88,
            "thresholdP20": 11
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 1.6,
            "accumNorm": 25.32,
            "thresholdP10": 9.52,
            "thresholdP20": 11.01
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 1.6,
            "accumNorm": 25.69,
            "thresholdP10": 10.08,
            "thresholdP20": 11.29
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 4.7,
            "accumNorm": 25.88,
            "thresholdP10": 10.67,
            "thresholdP20": 13.77
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 7.7,
            "accumNorm": 26.96,
            "thresholdP10": 10.67,
            "thresholdP20": 13.81
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 16,
            "accumNorm": 30.71,
            "thresholdP10": 10.61,
            "thresholdP20": 14.17
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 16,
            "accumNorm": 31.97,
            "thresholdP10": 10.54,
            "thresholdP20": 14.3
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 16,
            "accumNorm": 33.48,
            "thresholdP10": 11.21,
            "thresholdP20": 19.6
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 16.1,
            "accumNorm": 34.58,
            "thresholdP10": 11.94,
            "thresholdP20": 21.29
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 18.1,
            "accumNorm": 36.33,
            "thresholdP10": 12.6,
            "thresholdP20": 21.54
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 18.2,
            "accumNorm": 36.9,
            "thresholdP10": 14.35,
            "thresholdP20": 21.73
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 35.1,
            "accumNorm": 37.44,
            "thresholdP10": 15.07,
            "thresholdP20": 23.07
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 43.1,
            "accumNorm": 37.47,
            "thresholdP10": 20.36,
            "thresholdP20": 24.68
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 43.5,
            "accumNorm": 37.54,
            "thresholdP10": 20.36,
            "thresholdP20": 25.07
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 45.3,
            "accumNorm": 41.12,
            "thresholdP10": 22.02,
            "thresholdP20": 25.07
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 45.3,
            "accumNorm": 43.48,
            "thresholdP10": 23.86,
            "thresholdP20": 25.11
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 45.3,
            "accumNorm": 44.13,
            "thresholdP10": 25.14,
            "thresholdP20": 28.16
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 45.6,
            "accumNorm": 46.4,
            "thresholdP10": 25.22,
            "thresholdP20": 28.39
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 51.8,
            "accumNorm": 47.11,
            "thresholdP10": 25.57,
            "thresholdP20": 28.5
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 59,
            "accumNorm": 49.18,
            "thresholdP10": 25.92,
            "thresholdP20": 28.8
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 66,
            "accumNorm": 54.64,
            "thresholdP10": 26.09,
            "thresholdP20": 29.92
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 66,
            "accumNorm": 56.14,
            "thresholdP10": 27.67,
            "thresholdP20": 31.72
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 66,
            "accumNorm": 57.33,
            "thresholdP10": 28.06,
            "thresholdP20": 34.89
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 66,
            "accumNorm": 59.47,
            "thresholdP10": 28.74,
            "thresholdP20": 35.64
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 66.1,
            "accumNorm": 62.57,
            "thresholdP10": 28.74,
            "thresholdP20": 37.8
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 66.8,
            "accumNorm": 66.56,
            "thresholdP10": 28.83,
            "thresholdP20": 43.02
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 67.1,
            "accumNorm": 67.06,
            "thresholdP10": 29.34,
            "thresholdP20": 45.23
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 67.2,
            "accumNorm": 67.09,
            "thresholdP10": 29.85,
            "thresholdP20": 45.27
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 67.2,
            "accumNorm": 67.06,
            "thresholdP10": 31.81,
            "thresholdP20": 45.52
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 67.2,
            "accumNorm": 69.4,
            "thresholdP10": 32.09,
            "thresholdP20": 49.92
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 67.2,
            "accumNorm": 71.25,
            "thresholdP10": 33.09,
            "thresholdP20": 49.81
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 67.2,
            "accumNorm": 71.36,
            "thresholdP10": 33.57,
            "thresholdP20": 50.95
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 67.2,
            "accumNorm": 71.58,
            "thresholdP10": 34.38,
            "thresholdP20": 51.03
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 67.9,
            "accumNorm": 77.43,
            "thresholdP10": 34.58,
            "thresholdP20": 53.2
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 68.9,
            "accumNorm": 78.88,
            "thresholdP10": 34.86,
            "thresholdP20": 53.75
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 69.6,
            "accumNorm": 82.61,
            "thresholdP10": 41.5,
            "thresholdP20": 53.73
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 72.5,
            "accumNorm": 84.86,
            "thresholdP10": 49.3,
            "thresholdP20": 54.05
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 72.5,
            "accumNorm": 87.44,
            "thresholdP10": 49.33,
            "thresholdP20": 54.31
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 73.3,
            "accumNorm": 87.55,
            "thresholdP10": 49.49,
            "thresholdP20": 54.44
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 77.7,
            "accumNorm": 89.07,
            "thresholdP10": 49.38,
            "thresholdP20": 60.82
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 82.7,
            "accumNorm": 92.43,
            "thresholdP10": 50.42,
            "thresholdP20": 60.9
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 82.7,
            "accumNorm": 93.7,
            "thresholdP10": 53.3,
            "thresholdP20": 61.75
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 82.7,
            "accumNorm": 94.59,
            "thresholdP10": 53.47,
            "thresholdP20": 62.15
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 85.3,
            "accumNorm": 97.31,
            "thresholdP10": 53.58,
            "thresholdP20": 64.34
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 85.4,
            "accumNorm": 98.14,
            "thresholdP10": 55.32,
            "thresholdP20": 64.36
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 85.5,
            "accumNorm": 99.52,
            "thresholdP10": 61.99,
            "thresholdP20": 67.46
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 85.5,
            "accumNorm": 101.13,
            "thresholdP10": 64.53,
            "thresholdP20": 68.46
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 85.5,
            "accumNorm": 104.8,
            "thresholdP10": 64.49,
            "thresholdP20": 79.77
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 86.6,
            "accumNorm": 110.12,
            "thresholdP10": 64.9,
            "thresholdP20": 85.5
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 87.9,
            "accumNorm": 110.44,
            "thresholdP10": 64.89,
            "thresholdP20": 85.5
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 88,
            "accumNorm": 110.43,
            "thresholdP10": 65.08,
            "thresholdP20": 85.51
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 91.3,
            "accumNorm": 111.06,
            "thresholdP10": 64.92,
            "thresholdP20": 85.83
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 92.9,
            "accumNorm": 111.7,
            "thresholdP10": 65.42,
            "thresholdP20": 85.98
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 94,
            "accumNorm": 114.4,
            "thresholdP10": 66.47,
            "thresholdP20": 87.22
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 94.1,
            "accumNorm": 115.21,
            "thresholdP10": 67.12,
            "thresholdP20": 87.23
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 94.9,
            "accumNorm": 117.21,
            "thresholdP10": 67.32,
            "thresholdP20": 88.18
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 94.9,
            "accumNorm": 117.86,
            "thresholdP10": 67.31,
            "thresholdP20": 88.42
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 95.6,
            "accumNorm": 118.64,
            "thresholdP10": 67.26,
            "thresholdP20": 90.96
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 95.9,
            "accumNorm": 119.13,
            "thresholdP10": 68.85,
            "thresholdP20": 94.86
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 103.4,
            "accumNorm": 119.61,
            "thresholdP10": 69.26,
            "thresholdP20": 98.24
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 118.3,
            "accumNorm": 119.05,
            "thresholdP10": 69.29,
            "thresholdP20": 101.35
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 118.3,
            "accumNorm": 119.09,
            "thresholdP10": 75.37,
            "thresholdP20": 104.26
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 118.3,
            "accumNorm": 120.54,
            "thresholdP10": 77.5,
            "thresholdP20": 104.43
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 118.3,
            "accumNorm": 122.25,
            "thresholdP10": 80.18,
            "thresholdP20": 105.04
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 118.3,
            "accumNorm": 128.53,
            "thresholdP10": 85.49,
            "thresholdP20": 110.09
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 118.3,
            "accumNorm": 132.31,
            "thresholdP10": 90.88,
            "thresholdP20": 111.85
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 118.3,
            "accumNorm": 133.84,
            "thresholdP10": 98.58,
            "thresholdP20": 114.03
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 119.1,
            "accumNorm": 133.92,
            "thresholdP10": 100.05,
            "thresholdP20": 117.1
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 119.1,
            "accumNorm": 135.97,
            "thresholdP10": 101.89,
            "thresholdP20": 118.61
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 119.1,
            "accumNorm": 135.89,
            "thresholdP10": 101.98,
            "thresholdP20": 119.78
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 119.1,
            "accumNorm": 135.82,
            "thresholdP10": 102.02,
            "thresholdP20": 121.4
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 119.1,
            "accumNorm": 140.82,
            "thresholdP10": 102.04,
            "thresholdP20": 122.07
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 120,
            "accumNorm": 144.39,
            "thresholdP10": 102.46,
            "thresholdP20": 122.98
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 129.6,
            "accumNorm": 151.43,
            "thresholdP10": 109.12,
            "thresholdP20": 122.98
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 129.9,
            "accumNorm": 160.89,
            "thresholdP10": 110.16,
            "thresholdP20": 122.85
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 130.9,
            "accumNorm": 165.99,
            "thresholdP10": 113.91,
            "thresholdP20": 122.83
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 131.4,
            "accumNorm": 169.56,
            "thresholdP10": 114.65,
            "thresholdP20": 125.68
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 131.4,
            "accumNorm": 170.04,
            "thresholdP10": 115.19,
            "thresholdP20": 129.57
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 131.4,
            "accumNorm": 170.93,
            "thresholdP10": 115.19,
            "thresholdP20": 131.47
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 131.4,
            "accumNorm": 183.62,
            "thresholdP10": 114.44,
            "thresholdP20": 135.83
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 131.5,
            "accumNorm": 185.19,
            "thresholdP10": 116.61,
            "thresholdP20": 139.45
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 132.1,
            "accumNorm": 189.3,
            "thresholdP10": 120.13,
            "thresholdP20": 144.93
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 136.2,
            "accumNorm": 190.61,
            "thresholdP10": 122.24,
            "thresholdP20": 147.98
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 142.5,
            "accumNorm": 190.65,
            "thresholdP10": 124.59,
            "thresholdP20": 137.79
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 142.6,
            "accumNorm": 199.69,
            "thresholdP10": 129.5,
            "thresholdP20": 144.89
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 143,
            "accumNorm": 203.41,
            "thresholdP10": 139.94,
            "thresholdP20": 151.34
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 144,
            "accumNorm": 204.78,
            "thresholdP10": 140.07,
            "thresholdP20": 155.91
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 150.2,
            "accumNorm": 212.82,
            "thresholdP10": 140.7,
            "thresholdP20": 152.57
          }
        ]
      }
    }
  },
  {
    "id": "huancane",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "HUANCANE",
    "distrito": "HUANCANE",
    "lat": -15.2033,
    "lon": -69.7633,
    "altitud": 3841,
    "svgX": 500.6,
    "svgY": 349.2,
    "celdaPisco": {
      "lat": -15.25,
      "lon": -69.75,
      "distKm": 5.39,
      "latIdx": 172,
      "lonIdx": 116
    },
    "windows": {
      "30": {
        "accumObs": 81.3,
        "accumNorm": 113.6,
        "anomalyPct": -28.5,
        "percentile": 23.9,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 52.2,
          "correlacionVentana": 0.913,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 2.5,
            "accumNorm": 45.86,
            "thresholdP10": 16.51,
            "thresholdP20": 23.93
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 2.9,
            "accumNorm": 50.13,
            "thresholdP10": 17.08,
            "thresholdP20": 21.22
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 13.1,
            "accumNorm": 49.57,
            "thresholdP10": 19.73,
            "thresholdP20": 22.6
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 14.5,
            "accumNorm": 48.08,
            "thresholdP10": 20.88,
            "thresholdP20": 28.66
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 14.5,
            "accumNorm": 49.19,
            "thresholdP10": 20.87,
            "thresholdP20": 27.27
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 14.5,
            "accumNorm": 48.93,
            "thresholdP10": 20.87,
            "thresholdP20": 28.51
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 14.6,
            "accumNorm": 51.74,
            "thresholdP10": 21,
            "thresholdP20": 33.33
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 14.6,
            "accumNorm": 52.5,
            "thresholdP10": 20.58,
            "thresholdP20": 33.11
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 14.6,
            "accumNorm": 53.53,
            "thresholdP10": 20.25,
            "thresholdP20": 33.52
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 14.6,
            "accumNorm": 54.94,
            "thresholdP10": 20.27,
            "thresholdP20": 33.39
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 14.6,
            "accumNorm": 55.96,
            "thresholdP10": 20.53,
            "thresholdP20": 33.79
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 14.6,
            "accumNorm": 55.34,
            "thresholdP10": 20.03,
            "thresholdP20": 35.21
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 14.6,
            "accumNorm": 59.07,
            "thresholdP10": 23.15,
            "thresholdP20": 35.85
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 14.6,
            "accumNorm": 62.33,
            "thresholdP10": 23.55,
            "thresholdP20": 35.72
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 23.9,
            "accumNorm": 62.77,
            "thresholdP10": 29.44,
            "thresholdP20": 37.79
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 23.9,
            "accumNorm": 67.23,
            "thresholdP10": 35.6,
            "thresholdP20": 38.07
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 24.9,
            "accumNorm": 67.83,
            "thresholdP10": 36.54,
            "thresholdP20": 39.61
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 25,
            "accumNorm": 67.73,
            "thresholdP10": 36.73,
            "thresholdP20": 47.78
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 25.4,
            "accumNorm": 67.45,
            "thresholdP10": 39.56,
            "thresholdP20": 46.27
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 25.5,
            "accumNorm": 68.53,
            "thresholdP10": 41.5,
            "thresholdP20": 52.81
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 25.5,
            "accumNorm": 72.03,
            "thresholdP10": 44.83,
            "thresholdP20": 55.13
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 25.5,
            "accumNorm": 74.74,
            "thresholdP10": 45.74,
            "thresholdP20": 59.63
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 26.7,
            "accumNorm": 81.44,
            "thresholdP10": 48.06,
            "thresholdP20": 62.38
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 33,
            "accumNorm": 85.37,
            "thresholdP10": 51.88,
            "thresholdP20": 64.46
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 40,
            "accumNorm": 94.33,
            "thresholdP10": 57.09,
            "thresholdP20": 66.13
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 51.5,
            "accumNorm": 96.15,
            "thresholdP10": 63.62,
            "thresholdP20": 70.75
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 52.1,
            "accumNorm": 100.83,
            "thresholdP10": 64.93,
            "thresholdP20": 72.5
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 54.1,
            "accumNorm": 110.25,
            "thresholdP10": 58.87,
            "thresholdP20": 73.53
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 59.3,
            "accumNorm": 107.2,
            "thresholdP10": 68.5,
            "thresholdP20": 75.55
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 81.3,
            "accumNorm": 113.58,
            "thresholdP10": 68.54,
            "thresholdP20": 75.92
          }
        ]
      },
      "60": {
        "accumObs": 103.4,
        "accumNorm": 157.9,
        "anomalyPct": -34.5,
        "percentile": 5.5,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 52.2,
          "correlacionVentana": 0.947,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 84.4,
            "thresholdP10": 47.25,
            "thresholdP20": 51.2
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0,
            "accumNorm": 84.84,
            "thresholdP10": 47.36,
            "thresholdP20": 49.03
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0,
            "accumNorm": 86.89,
            "thresholdP10": 47.56,
            "thresholdP20": 51.25
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0,
            "accumNorm": 86.56,
            "thresholdP10": 47.71,
            "thresholdP20": 51.61
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0.1,
            "accumNorm": 85.72,
            "thresholdP10": 47.76,
            "thresholdP20": 52.27
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 0.2,
            "accumNorm": 88.55,
            "thresholdP10": 47.77,
            "thresholdP20": 52.64
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 4,
            "accumNorm": 85.8,
            "thresholdP10": 48.18,
            "thresholdP20": 52.82
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 4.6,
            "accumNorm": 85.8,
            "thresholdP10": 48.06,
            "thresholdP20": 53.38
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 7.2,
            "accumNorm": 84.68,
            "thresholdP10": 49.2,
            "thresholdP20": 54.14
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 7.2,
            "accumNorm": 83.94,
            "thresholdP10": 49.07,
            "thresholdP20": 58.81
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 8.1,
            "accumNorm": 83.04,
            "thresholdP10": 49.35,
            "thresholdP20": 60.58
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 10.5,
            "accumNorm": 84.72,
            "thresholdP10": 49.44,
            "thresholdP20": 57.58
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 10.6,
            "accumNorm": 91.65,
            "thresholdP10": 48.99,
            "thresholdP20": 58.15
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 10.6,
            "accumNorm": 92.54,
            "thresholdP10": 49,
            "thresholdP20": 64.15
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 10.6,
            "accumNorm": 94.7,
            "thresholdP10": 49.77,
            "thresholdP20": 64.18
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 10.6,
            "accumNorm": 96.17,
            "thresholdP10": 50.24,
            "thresholdP20": 68.5
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 10.6,
            "accumNorm": 97.61,
            "thresholdP10": 49.72,
            "thresholdP20": 68.99
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 11.1,
            "accumNorm": 97.58,
            "thresholdP10": 51.43,
            "thresholdP20": 72.53
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 11.1,
            "accumNorm": 97.58,
            "thresholdP10": 71.26,
            "thresholdP20": 76.52
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 11.1,
            "accumNorm": 97.58,
            "thresholdP10": 71.86,
            "thresholdP20": 75.48
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 11.2,
            "accumNorm": 96.04,
            "thresholdP10": 71.86,
            "thresholdP20": 77.32
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 11.3,
            "accumNorm": 95.03,
            "thresholdP10": 69.33,
            "thresholdP20": 77.29
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 11.3,
            "accumNorm": 94.46,
            "thresholdP10": 69.2,
            "thresholdP20": 76.29
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 12.7,
            "accumNorm": 92.69,
            "thresholdP10": 69.17,
            "thresholdP20": 75.71
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 12.8,
            "accumNorm": 91.91,
            "thresholdP10": 66.84,
            "thresholdP20": 74.93
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 13.5,
            "accumNorm": 91.93,
            "thresholdP10": 64.09,
            "thresholdP20": 69.65
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 15.1,
            "accumNorm": 97.15,
            "thresholdP10": 63.94,
            "thresholdP20": 69.09
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 21,
            "accumNorm": 100.05,
            "thresholdP10": 63.94,
            "thresholdP20": 71.84
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 21,
            "accumNorm": 101.58,
            "thresholdP10": 64.67,
            "thresholdP20": 71.4
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 22.1,
            "accumNorm": 100.37,
            "thresholdP10": 64.88,
            "thresholdP20": 68.86
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 24.6,
            "accumNorm": 103.84,
            "thresholdP10": 64.99,
            "thresholdP20": 69.83
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 25,
            "accumNorm": 102.37,
            "thresholdP10": 65.74,
            "thresholdP20": 71.83
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 35.2,
            "accumNorm": 106.8,
            "thresholdP10": 67.67,
            "thresholdP20": 80.71
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 36.6,
            "accumNorm": 107.18,
            "thresholdP10": 71.59,
            "thresholdP20": 81.63
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 36.7,
            "accumNorm": 106.07,
            "thresholdP10": 71.5,
            "thresholdP20": 78.81
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 36.7,
            "accumNorm": 105.68,
            "thresholdP10": 72.08,
            "thresholdP20": 78.39
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 36.7,
            "accumNorm": 105.39,
            "thresholdP10": 75.87,
            "thresholdP20": 82.02
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 36.7,
            "accumNorm": 104.12,
            "thresholdP10": 72.45,
            "thresholdP20": 85.79
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 36.7,
            "accumNorm": 102.95,
            "thresholdP10": 73.01,
            "thresholdP20": 88.48
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 36.7,
            "accumNorm": 101.15,
            "thresholdP10": 75.06,
            "thresholdP20": 90.11
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 36.7,
            "accumNorm": 104.13,
            "thresholdP10": 74.24,
            "thresholdP20": 88.55
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 36.7,
            "accumNorm": 106.04,
            "thresholdP10": 61,
            "thresholdP20": 75.17
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 36.7,
            "accumNorm": 102.43,
            "thresholdP10": 59.56,
            "thresholdP20": 77.93
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 36.7,
            "accumNorm": 109.15,
            "thresholdP10": 63.83,
            "thresholdP20": 72.96
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 46,
            "accumNorm": 111.54,
            "thresholdP10": 67.87,
            "thresholdP20": 77.47
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 46,
            "accumNorm": 118.28,
            "thresholdP10": 67.62,
            "thresholdP20": 86.02
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 47,
            "accumNorm": 119.05,
            "thresholdP10": 67.44,
            "thresholdP20": 88.85
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 47.2,
            "accumNorm": 113.5,
            "thresholdP10": 67.93,
            "thresholdP20": 93.14
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 47.5,
            "accumNorm": 118.08,
            "thresholdP10": 68.53,
            "thresholdP20": 87.46
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 47.6,
            "accumNorm": 118.37,
            "thresholdP10": 67.39,
            "thresholdP20": 90
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 47.6,
            "accumNorm": 125.5,
            "thresholdP10": 71.21,
            "thresholdP20": 93.84
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 47.6,
            "accumNorm": 131.98,
            "thresholdP10": 74.92,
            "thresholdP20": 91.67
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 48.9,
            "accumNorm": 134.28,
            "thresholdP10": 81.7,
            "thresholdP20": 88.17
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 55.2,
            "accumNorm": 141.95,
            "thresholdP10": 83.19,
            "thresholdP20": 91.21
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 62.1,
            "accumNorm": 144.59,
            "thresholdP10": 86.27,
            "thresholdP20": 92.04
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 73.6,
            "accumNorm": 142.47,
            "thresholdP10": 91.48,
            "thresholdP20": 111.48
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 74.3,
            "accumNorm": 143.11,
            "thresholdP10": 97.4,
            "thresholdP20": 101.5
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 76.2,
            "accumNorm": 148.98,
            "thresholdP10": 101.27,
            "thresholdP20": 108.52
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 81.4,
            "accumNorm": 155.91,
            "thresholdP10": 108.03,
            "thresholdP20": 118.18
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 103.4,
            "accumNorm": 157.93,
            "thresholdP10": 108.87,
            "thresholdP20": 117.88
          }
        ]
      },
      "90": {
        "accumObs": 149.9,
        "accumNorm": 201.3,
        "anomalyPct": -25.5,
        "percentile": 2.3,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 52.2,
          "correlacionVentana": 0.956,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0,
            "accumNorm": 31.29,
            "thresholdP10": 9.8,
            "thresholdP20": 20.12
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.1,
            "accumNorm": 32.11,
            "thresholdP10": 12.26,
            "thresholdP20": 20.28
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.1,
            "accumNorm": 34.95,
            "thresholdP10": 16.12,
            "thresholdP20": 20.37
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.1,
            "accumNorm": 37.19,
            "thresholdP10": 16.43,
            "thresholdP20": 20.35
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 0.2,
            "accumNorm": 37.6,
            "thresholdP10": 19.41,
            "thresholdP20": 24.54
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 4.3,
            "accumNorm": 38.84,
            "thresholdP10": 19.6,
            "thresholdP20": 26.49
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 9.5,
            "accumNorm": 39.61,
            "thresholdP10": 20.29,
            "thresholdP20": 27.53
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 13.6,
            "accumNorm": 40.95,
            "thresholdP10": 20.29,
            "thresholdP20": 30.03
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 13.6,
            "accumNorm": 42.61,
            "thresholdP10": 20.31,
            "thresholdP20": 29.96
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 13.6,
            "accumNorm": 43.15,
            "thresholdP10": 25.82,
            "thresholdP20": 31.14
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 14.2,
            "accumNorm": 47.76,
            "thresholdP10": 26.2,
            "thresholdP20": 31.16
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 30,
            "accumNorm": 57.26,
            "thresholdP10": 29.96,
            "thresholdP20": 31.81
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 30.2,
            "accumNorm": 59.36,
            "thresholdP10": 31.52,
            "thresholdP20": 33.24
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 30.4,
            "accumNorm": 60.64,
            "thresholdP10": 31.53,
            "thresholdP20": 33.26
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 34.3,
            "accumNorm": 61.27,
            "thresholdP10": 31.88,
            "thresholdP20": 34.17
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 34.6,
            "accumNorm": 68.71,
            "thresholdP10": 32.46,
            "thresholdP20": 35.24
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 34.7,
            "accumNorm": 70.08,
            "thresholdP10": 32.56,
            "thresholdP20": 36.74
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 34.7,
            "accumNorm": 70.09,
            "thresholdP10": 32.66,
            "thresholdP20": 37.29
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 34.7,
            "accumNorm": 70.09,
            "thresholdP10": 34.05,
            "thresholdP20": 40.35
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 34.7,
            "accumNorm": 70.5,
            "thresholdP10": 34.19,
            "thresholdP20": 41.93
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 35.3,
            "accumNorm": 70.92,
            "thresholdP10": 37.2,
            "thresholdP20": 42.54
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 35.3,
            "accumNorm": 71.01,
            "thresholdP10": 37.17,
            "thresholdP20": 42.54
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 38.6,
            "accumNorm": 71.01,
            "thresholdP10": 37.25,
            "thresholdP20": 42.65
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 44,
            "accumNorm": 71.32,
            "thresholdP10": 37.26,
            "thresholdP20": 42.92
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 44.3,
            "accumNorm": 73.3,
            "thresholdP10": 37.25,
            "thresholdP20": 44.44
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 44.6,
            "accumNorm": 77.45,
            "thresholdP10": 39.46,
            "thresholdP20": 45.94
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 45.9,
            "accumNorm": 86,
            "thresholdP10": 40.95,
            "thresholdP20": 47.3
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 46.2,
            "accumNorm": 87.83,
            "thresholdP10": 43.92,
            "thresholdP20": 49.16
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 46.5,
            "accumNorm": 88.8,
            "thresholdP10": 47.31,
            "thresholdP20": 49.4
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 46.5,
            "accumNorm": 89.95,
            "thresholdP10": 48.13,
            "thresholdP20": 49.41
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 46.5,
            "accumNorm": 90.87,
            "thresholdP10": 48.67,
            "thresholdP20": 52.77
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 46.5,
            "accumNorm": 93.7,
            "thresholdP10": 48.79,
            "thresholdP20": 53.55
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 46.5,
            "accumNorm": 94.02,
            "thresholdP10": 48.78,
            "thresholdP20": 54.49
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 46.5,
            "accumNorm": 93.89,
            "thresholdP10": 48.95,
            "thresholdP20": 55.45
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 46.6,
            "accumNorm": 97.73,
            "thresholdP10": 49.05,
            "thresholdP20": 55.45
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 46.7,
            "accumNorm": 103.6,
            "thresholdP10": 49.06,
            "thresholdP20": 55.77
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 50.5,
            "accumNorm": 104.31,
            "thresholdP10": 49.64,
            "thresholdP20": 56.52
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 51.1,
            "accumNorm": 104.26,
            "thresholdP10": 49.64,
            "thresholdP20": 57.11
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 53.7,
            "accumNorm": 104.26,
            "thresholdP10": 52.28,
            "thresholdP20": 57.22
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 53.7,
            "accumNorm": 104.27,
            "thresholdP10": 53.95,
            "thresholdP20": 61.76
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 54.6,
            "accumNorm": 104.23,
            "thresholdP10": 55.67,
            "thresholdP20": 63.14
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 57,
            "accumNorm": 105.38,
            "thresholdP10": 55.66,
            "thresholdP20": 65.71
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 57.1,
            "accumNorm": 107.19,
            "thresholdP10": 55.68,
            "thresholdP20": 66.38
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 57.1,
            "accumNorm": 107.16,
            "thresholdP10": 56.18,
            "thresholdP20": 66.95
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 57.1,
            "accumNorm": 107.43,
            "thresholdP10": 57.46,
            "thresholdP20": 67.42
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 57.1,
            "accumNorm": 108.1,
            "thresholdP10": 58.45,
            "thresholdP20": 77.23
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 57.1,
            "accumNorm": 113.29,
            "thresholdP10": 59.7,
            "thresholdP20": 82.98
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 57.6,
            "accumNorm": 113.33,
            "thresholdP10": 60.1,
            "thresholdP20": 84.42
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 57.6,
            "accumNorm": 118.62,
            "thresholdP10": 80.28,
            "thresholdP20": 89.06
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 57.6,
            "accumNorm": 118.6,
            "thresholdP10": 82.76,
            "thresholdP20": 91.21
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 57.7,
            "accumNorm": 118.33,
            "thresholdP10": 86.67,
            "thresholdP20": 93.25
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 57.8,
            "accumNorm": 118.57,
            "thresholdP10": 86.53,
            "thresholdP20": 93.38
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 57.8,
            "accumNorm": 118.68,
            "thresholdP10": 86.6,
            "thresholdP20": 93.38
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 59.3,
            "accumNorm": 121.16,
            "thresholdP10": 86.86,
            "thresholdP20": 93.66
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 59.3,
            "accumNorm": 122.73,
            "thresholdP10": 87.16,
            "thresholdP20": 93.66
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 60,
            "accumNorm": 123.65,
            "thresholdP10": 87.22,
            "thresholdP20": 93.64
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 61.6,
            "accumNorm": 124.64,
            "thresholdP10": 89.87,
            "thresholdP20": 94.76
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 67.5,
            "accumNorm": 127.4,
            "thresholdP10": 89.87,
            "thresholdP20": 94.9
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 67.5,
            "accumNorm": 129.13,
            "thresholdP10": 91.29,
            "thresholdP20": 94.89
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 68.6,
            "accumNorm": 128.82,
            "thresholdP10": 94.64,
            "thresholdP20": 95.89
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 71.1,
            "accumNorm": 129,
            "thresholdP10": 96.08,
            "thresholdP20": 99.24
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 71.5,
            "accumNorm": 130.66,
            "thresholdP10": 97.5,
            "thresholdP20": 103.17
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 81.7,
            "accumNorm": 130.97,
            "thresholdP10": 100.46,
            "thresholdP20": 103.59
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 83.1,
            "accumNorm": 133.91,
            "thresholdP10": 100.46,
            "thresholdP20": 104.46
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 83.2,
            "accumNorm": 132.69,
            "thresholdP10": 100.37,
            "thresholdP20": 104.47
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 83.2,
            "accumNorm": 132.1,
            "thresholdP10": 100.32,
            "thresholdP20": 105.09
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 83.2,
            "accumNorm": 138.29,
            "thresholdP10": 101.35,
            "thresholdP20": 106.29
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 83.2,
            "accumNorm": 141.5,
            "thresholdP10": 103.91,
            "thresholdP20": 107.35
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 83.2,
            "accumNorm": 141.74,
            "thresholdP10": 105.17,
            "thresholdP20": 109.98
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 83.2,
            "accumNorm": 142.69,
            "thresholdP10": 105.02,
            "thresholdP20": 110.16
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 83.2,
            "accumNorm": 142.73,
            "thresholdP10": 108.43,
            "thresholdP20": 113.85
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 83.2,
            "accumNorm": 148.81,
            "thresholdP10": 108.47,
            "thresholdP20": 114.73
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 83.2,
            "accumNorm": 148.8,
            "thresholdP10": 110.06,
            "thresholdP20": 118.13
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 83.2,
            "accumNorm": 149.81,
            "thresholdP10": 109.7,
            "thresholdP20": 117.91
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 92.6,
            "accumNorm": 156.08,
            "thresholdP10": 111.42,
            "thresholdP20": 122.25
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 92.6,
            "accumNorm": 156.46,
            "thresholdP10": 111.61,
            "thresholdP20": 123.02
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 93.5,
            "accumNorm": 159.33,
            "thresholdP10": 112.98,
            "thresholdP20": 133.65
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 93.7,
            "accumNorm": 167.66,
            "thresholdP10": 113.19,
            "thresholdP20": 129.81
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 94,
            "accumNorm": 167.66,
            "thresholdP10": 115.33,
            "thresholdP20": 137.62
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 94.1,
            "accumNorm": 174.56,
            "thresholdP10": 119.5,
            "thresholdP20": 141.25
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 94.1,
            "accumNorm": 172.72,
            "thresholdP10": 119.98,
            "thresholdP20": 141.25
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 94.1,
            "accumNorm": 172.08,
            "thresholdP10": 121.2,
            "thresholdP20": 146.93
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 95.4,
            "accumNorm": 175.41,
            "thresholdP10": 130.85,
            "thresholdP20": 147.13
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 101.7,
            "accumNorm": 180.48,
            "thresholdP10": 135.35,
            "thresholdP20": 150.29
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 108.6,
            "accumNorm": 189.05,
            "thresholdP10": 149.71,
            "thresholdP20": 154.08
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 120.1,
            "accumNorm": 190,
            "thresholdP10": 147.99,
            "thresholdP20": 157.92
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 120.8,
            "accumNorm": 190.93,
            "thresholdP10": 153.2,
            "thresholdP20": 164.71
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 122.7,
            "accumNorm": 196.26,
            "thresholdP10": 158.6,
            "thresholdP20": 174.35
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 127.9,
            "accumNorm": 202.02,
            "thresholdP10": 163.89,
            "thresholdP20": 177.19
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 149.9,
            "accumNorm": 201.31,
            "thresholdP10": 162.08,
            "thresholdP20": 181.47
          }
        ]
      }
    }
  },
  {
    "id": "taraco",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "HUANCANE",
    "distrito": "TARACO",
    "lat": -15.285,
    "lon": -69.903,
    "altitud": 3825,
    "svgX": 485.2,
    "svgY": 356,
    "celdaPisco": {
      "lat": -15.25,
      "lon": -69.95,
      "distKm": 6.37,
      "latIdx": 172,
      "lonIdx": 114
    },
    "windows": {
      "30": {
        "accumObs": 91.4,
        "accumNorm": 106,
        "anomalyPct": -13.8,
        "percentile": 23.3,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 50.3,
          "correlacionVentana": 0.897,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 3.3,
            "accumNorm": 37.83,
            "thresholdP10": 17.57,
            "thresholdP20": 23.24
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 8.9,
            "accumNorm": 42.01,
            "thresholdP10": 19.3,
            "thresholdP20": 22.92
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 18.6,
            "accumNorm": 35.27,
            "thresholdP10": 21.7,
            "thresholdP20": 26.29
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 19.2,
            "accumNorm": 37.16,
            "thresholdP10": 21.7,
            "thresholdP20": 28.34
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 19.5,
            "accumNorm": 39.16,
            "thresholdP10": 23.01,
            "thresholdP20": 29.02
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 19.6,
            "accumNorm": 44.09,
            "thresholdP10": 21.71,
            "thresholdP20": 28.3
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 19.9,
            "accumNorm": 46.1,
            "thresholdP10": 27.7,
            "thresholdP20": 30.3
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 20.3,
            "accumNorm": 45.24,
            "thresholdP10": 25.23,
            "thresholdP20": 31.49
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 20.6,
            "accumNorm": 45.48,
            "thresholdP10": 24.6,
            "thresholdP20": 33.3
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 20.6,
            "accumNorm": 47.38,
            "thresholdP10": 22.7,
            "thresholdP20": 36.26
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 20.6,
            "accumNorm": 50.41,
            "thresholdP10": 22.87,
            "thresholdP20": 36.8
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 20.6,
            "accumNorm": 53.79,
            "thresholdP10": 25.3,
            "thresholdP20": 35.25
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 20.6,
            "accumNorm": 56.06,
            "thresholdP10": 27.85,
            "thresholdP20": 37.32
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 20.6,
            "accumNorm": 56.21,
            "thresholdP10": 28.48,
            "thresholdP20": 37.42
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 30.3,
            "accumNorm": 57.99,
            "thresholdP10": 31.85,
            "thresholdP20": 38.95
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 31.9,
            "accumNorm": 58.72,
            "thresholdP10": 34.14,
            "thresholdP20": 42.45
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 40.2,
            "accumNorm": 58.09,
            "thresholdP10": 38.47,
            "thresholdP20": 45.38
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 45.9,
            "accumNorm": 64.66,
            "thresholdP10": 39.33,
            "thresholdP20": 46.27
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 48,
            "accumNorm": 66.44,
            "thresholdP10": 44.09,
            "thresholdP20": 49.51
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 48,
            "accumNorm": 69.37,
            "thresholdP10": 44.04,
            "thresholdP20": 52.66
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 48,
            "accumNorm": 74.04,
            "thresholdP10": 43.83,
            "thresholdP20": 54.29
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 48,
            "accumNorm": 80.29,
            "thresholdP10": 44.32,
            "thresholdP20": 55.43
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 48,
            "accumNorm": 85.23,
            "thresholdP10": 45.54,
            "thresholdP20": 59.63
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 51.4,
            "accumNorm": 90.28,
            "thresholdP10": 47.42,
            "thresholdP20": 58.3
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 59.8,
            "accumNorm": 97.63,
            "thresholdP10": 51.76,
            "thresholdP20": 62.33
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 69.6,
            "accumNorm": 98.06,
            "thresholdP10": 52.09,
            "thresholdP20": 68.9
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 71.3,
            "accumNorm": 101.68,
            "thresholdP10": 51.68,
            "thresholdP20": 75.53
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 73.5,
            "accumNorm": 106.37,
            "thresholdP10": 52.91,
            "thresholdP20": 84.03
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 80.4,
            "accumNorm": 107.23,
            "thresholdP10": 60.21,
            "thresholdP20": 83.64
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 91.4,
            "accumNorm": 106.05,
            "thresholdP10": 64.32,
            "thresholdP20": 80.73
          }
        ]
      },
      "60": {
        "accumObs": 119.3,
        "accumNorm": 152.5,
        "anomalyPct": -21.8,
        "percentile": 23.8,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 50.3,
          "correlacionVentana": 0.93,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 75.54,
            "thresholdP10": 35.39,
            "thresholdP20": 46.6
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0,
            "accumNorm": 76.08,
            "thresholdP10": 35.39,
            "thresholdP20": 45.66
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0,
            "accumNorm": 77.5,
            "thresholdP10": 35.4,
            "thresholdP20": 46.04
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0.1,
            "accumNorm": 79.46,
            "thresholdP10": 35.35,
            "thresholdP20": 46.73
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0.7,
            "accumNorm": 80.93,
            "thresholdP10": 34.99,
            "thresholdP20": 46.7
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 0.9,
            "accumNorm": 78.1,
            "thresholdP10": 41.35,
            "thresholdP20": 46.91
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 3.9,
            "accumNorm": 73.01,
            "thresholdP10": 43.36,
            "thresholdP20": 47.09
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 11.8,
            "accumNorm": 73.33,
            "thresholdP10": 43.82,
            "thresholdP20": 47.62
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 13.3,
            "accumNorm": 73.01,
            "thresholdP10": 43.9,
            "thresholdP20": 47.64
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 13.3,
            "accumNorm": 72.95,
            "thresholdP10": 40.84,
            "thresholdP20": 47.66
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 13.4,
            "accumNorm": 72.98,
            "thresholdP10": 40.03,
            "thresholdP20": 48.01
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 15.2,
            "accumNorm": 72.49,
            "thresholdP10": 40.24,
            "thresholdP20": 50.11
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 15.2,
            "accumNorm": 72.72,
            "thresholdP10": 39.51,
            "thresholdP20": 48.99
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 15.2,
            "accumNorm": 75.08,
            "thresholdP10": 39.15,
            "thresholdP20": 48.99
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 15.2,
            "accumNorm": 78.21,
            "thresholdP10": 39.84,
            "thresholdP20": 53.35
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 15.2,
            "accumNorm": 77.1,
            "thresholdP10": 39.6,
            "thresholdP20": 56.04
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 15.2,
            "accumNorm": 79.15,
            "thresholdP10": 38.21,
            "thresholdP20": 64.44
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 15.3,
            "accumNorm": 80.55,
            "thresholdP10": 39.76,
            "thresholdP20": 65.29
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 15.3,
            "accumNorm": 80.55,
            "thresholdP10": 45.97,
            "thresholdP20": 65.89
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 15.3,
            "accumNorm": 80.69,
            "thresholdP10": 47.19,
            "thresholdP20": 68.01
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 15.6,
            "accumNorm": 79.77,
            "thresholdP10": 48.64,
            "thresholdP20": 62.88
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 16.8,
            "accumNorm": 79.24,
            "thresholdP10": 48.52,
            "thresholdP20": 62.05
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 17,
            "accumNorm": 78.16,
            "thresholdP10": 48.51,
            "thresholdP20": 57.62
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 18.6,
            "accumNorm": 77.51,
            "thresholdP10": 48.76,
            "thresholdP20": 57.6
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 19.1,
            "accumNorm": 76.47,
            "thresholdP10": 50.63,
            "thresholdP20": 57.98
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 20.6,
            "accumNorm": 73.81,
            "thresholdP10": 48.72,
            "thresholdP20": 56.81
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 22.2,
            "accumNorm": 72.85,
            "thresholdP10": 46.35,
            "thresholdP20": 57.42
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 27,
            "accumNorm": 72.62,
            "thresholdP10": 47.81,
            "thresholdP20": 55.75
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 27,
            "accumNorm": 74.23,
            "thresholdP10": 47.25,
            "thresholdP20": 56.54
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 27.9,
            "accumNorm": 75.67,
            "thresholdP10": 48.79,
            "thresholdP20": 56.45
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 31.2,
            "accumNorm": 76.8,
            "thresholdP10": 50.83,
            "thresholdP20": 56.68
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 36.8,
            "accumNorm": 79.08,
            "thresholdP10": 52.78,
            "thresholdP20": 59.03
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 46.5,
            "accumNorm": 83.54,
            "thresholdP10": 52.94,
            "thresholdP20": 60.39
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 47.1,
            "accumNorm": 83.5,
            "thresholdP10": 56.08,
            "thresholdP20": 60.23
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 47.4,
            "accumNorm": 85.16,
            "thresholdP10": 55.64,
            "thresholdP20": 60.37
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 47.5,
            "accumNorm": 88.22,
            "thresholdP10": 53.28,
            "thresholdP20": 59
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 47.7,
            "accumNorm": 89.28,
            "thresholdP10": 52.45,
            "thresholdP20": 61.08
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 48.1,
            "accumNorm": 92.45,
            "thresholdP10": 52.99,
            "thresholdP20": 63.2
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 48.5,
            "accumNorm": 93.2,
            "thresholdP10": 53.94,
            "thresholdP20": 63.63
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 48.5,
            "accumNorm": 90.61,
            "thresholdP10": 55.34,
            "thresholdP20": 64.28
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 48.5,
            "accumNorm": 88.99,
            "thresholdP10": 57.8,
            "thresholdP20": 69.64
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 48.5,
            "accumNorm": 88.42,
            "thresholdP10": 62.18,
            "thresholdP20": 69.2
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 48.5,
            "accumNorm": 90.96,
            "thresholdP10": 63.25,
            "thresholdP20": 70.4
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 48.5,
            "accumNorm": 94.31,
            "thresholdP10": 54.12,
            "thresholdP20": 69.86
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 58.2,
            "accumNorm": 94.86,
            "thresholdP10": 58.87,
            "thresholdP20": 68.92
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 59.8,
            "accumNorm": 95.73,
            "thresholdP10": 58.11,
            "thresholdP20": 72.31
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 68.1,
            "accumNorm": 101.96,
            "thresholdP10": 58.5,
            "thresholdP20": 72.34
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 73.8,
            "accumNorm": 105.53,
            "thresholdP10": 57.78,
            "thresholdP20": 71.25
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 75.9,
            "accumNorm": 109.11,
            "thresholdP10": 60.59,
            "thresholdP20": 68.79
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 75.9,
            "accumNorm": 109.58,
            "thresholdP10": 62.01,
            "thresholdP20": 72.08
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 75.9,
            "accumNorm": 109.89,
            "thresholdP10": 66.59,
            "thresholdP20": 80.07
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 75.9,
            "accumNorm": 108.89,
            "thresholdP10": 66.82,
            "thresholdP20": 81.25
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 75.9,
            "accumNorm": 120.06,
            "thresholdP10": 68.78,
            "thresholdP20": 84.27
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 79.3,
            "accumNorm": 128.66,
            "thresholdP10": 69.18,
            "thresholdP20": 87.02
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 87.7,
            "accumNorm": 138.5,
            "thresholdP10": 70.15,
            "thresholdP20": 94.36
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 97.5,
            "accumNorm": 140.14,
            "thresholdP10": 72.71,
            "thresholdP20": 99.16
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 99.2,
            "accumNorm": 140.51,
            "thresholdP10": 74.96,
            "thresholdP20": 99.41
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 101.4,
            "accumNorm": 149.32,
            "thresholdP10": 77.56,
            "thresholdP20": 101.39
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 108.3,
            "accumNorm": 146.18,
            "thresholdP10": 82.89,
            "thresholdP20": 107.62
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 119.3,
            "accumNorm": 152.52,
            "thresholdP10": 87.27,
            "thresholdP20": 107.61
          }
        ]
      },
      "90": {
        "accumObs": 160.9,
        "accumNorm": 190.2,
        "anomalyPct": -15.4,
        "percentile": 20.3,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 50.3,
          "correlacionVentana": 0.941,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 1.5,
            "accumNorm": 44.33,
            "thresholdP10": 13.66,
            "thresholdP20": 22.72
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 1.7,
            "accumNorm": 44.33,
            "thresholdP10": 14.39,
            "thresholdP20": 22.32
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 1.7,
            "accumNorm": 44.32,
            "thresholdP10": 14.24,
            "thresholdP20": 21.39
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 1.9,
            "accumNorm": 44.38,
            "thresholdP10": 15.13,
            "thresholdP20": 21.61
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 3.5,
            "accumNorm": 44.29,
            "thresholdP10": 15.7,
            "thresholdP20": 24.26
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 6.9,
            "accumNorm": 44.25,
            "thresholdP10": 15.9,
            "thresholdP20": 29.35
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 11.3,
            "accumNorm": 44.34,
            "thresholdP10": 16.99,
            "thresholdP20": 29.83
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 16,
            "accumNorm": 44.28,
            "thresholdP10": 20.89,
            "thresholdP20": 30.06
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 16,
            "accumNorm": 48.82,
            "thresholdP10": 22.22,
            "thresholdP20": 30.07
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 16,
            "accumNorm": 55.68,
            "thresholdP10": 22.51,
            "thresholdP20": 30.11
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 16,
            "accumNorm": 58.08,
            "thresholdP10": 21.8,
            "thresholdP20": 30.14
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 22.4,
            "accumNorm": 61.53,
            "thresholdP10": 23.27,
            "thresholdP20": 30.85
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 24.3,
            "accumNorm": 65.88,
            "thresholdP10": 24.22,
            "thresholdP20": 30.82
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 25.1,
            "accumNorm": 66.68,
            "thresholdP10": 24.22,
            "thresholdP20": 30.96
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 30.7,
            "accumNorm": 67.08,
            "thresholdP10": 24.67,
            "thresholdP20": 31.24
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 30.7,
            "accumNorm": 73,
            "thresholdP10": 24.67,
            "thresholdP20": 31.24
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 30.7,
            "accumNorm": 78.41,
            "thresholdP10": 24.69,
            "thresholdP20": 31.63
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 30.7,
            "accumNorm": 79.32,
            "thresholdP10": 26.69,
            "thresholdP20": 32.62
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 30.7,
            "accumNorm": 79.66,
            "thresholdP10": 28.13,
            "thresholdP20": 32.61
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 30.7,
            "accumNorm": 80.63,
            "thresholdP10": 28.13,
            "thresholdP20": 32.62
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 31.1,
            "accumNorm": 80.58,
            "thresholdP10": 28.89,
            "thresholdP20": 32.63
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 31.1,
            "accumNorm": 80.61,
            "thresholdP10": 29.46,
            "thresholdP20": 32.63
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 33.4,
            "accumNorm": 80.62,
            "thresholdP10": 30.93,
            "thresholdP20": 32.74
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 37.3,
            "accumNorm": 84.17,
            "thresholdP10": 31.28,
            "thresholdP20": 33.21
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 38.4,
            "accumNorm": 86.07,
            "thresholdP10": 32.11,
            "thresholdP20": 34.75
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 38.5,
            "accumNorm": 86.44,
            "thresholdP10": 33.71,
            "thresholdP20": 37.69
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 39.7,
            "accumNorm": 87.06,
            "thresholdP10": 35.57,
            "thresholdP20": 41.4
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 40.2,
            "accumNorm": 86.98,
            "thresholdP10": 36.38,
            "thresholdP20": 43.43
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 41.6,
            "accumNorm": 87.04,
            "thresholdP10": 40.15,
            "thresholdP20": 44.43
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 41.6,
            "accumNorm": 87.55,
            "thresholdP10": 40.14,
            "thresholdP20": 45.36
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 41.6,
            "accumNorm": 88.77,
            "thresholdP10": 40.14,
            "thresholdP20": 50.43
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 41.6,
            "accumNorm": 90.23,
            "thresholdP10": 40.15,
            "thresholdP20": 50.73
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 41.6,
            "accumNorm": 93.19,
            "thresholdP10": 40.17,
            "thresholdP20": 51.63
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 41.6,
            "accumNorm": 95.03,
            "thresholdP10": 40.17,
            "thresholdP20": 53.74
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 42.2,
            "accumNorm": 97.45,
            "thresholdP10": 40.18,
            "thresholdP20": 53.74
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 42.4,
            "accumNorm": 100.97,
            "thresholdP10": 43.83,
            "thresholdP20": 53.86
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 45.4,
            "accumNorm": 100.57,
            "thresholdP10": 44.48,
            "thresholdP20": 53.88
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 53.4,
            "accumNorm": 99.88,
            "thresholdP10": 44.99,
            "thresholdP20": 54.02
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 54.8,
            "accumNorm": 101.67,
            "thresholdP10": 45.6,
            "thresholdP20": 54.22
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 54.8,
            "accumNorm": 99.71,
            "thresholdP10": 45.81,
            "thresholdP20": 54.23
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 55,
            "accumNorm": 99.7,
            "thresholdP10": 46.72,
            "thresholdP20": 54.23
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 56.7,
            "accumNorm": 99.98,
            "thresholdP10": 47.12,
            "thresholdP20": 54.29
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 56.7,
            "accumNorm": 100.34,
            "thresholdP10": 47.44,
            "thresholdP20": 54.29
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 56.7,
            "accumNorm": 101.57,
            "thresholdP10": 48.02,
            "thresholdP20": 54.29
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 56.7,
            "accumNorm": 102.45,
            "thresholdP10": 53.29,
            "thresholdP20": 55.13
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 56.7,
            "accumNorm": 103.65,
            "thresholdP10": 53.3,
            "thresholdP20": 57.81
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 56.7,
            "accumNorm": 103.37,
            "thresholdP10": 53.61,
            "thresholdP20": 66.57
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 56.9,
            "accumNorm": 99.96,
            "thresholdP10": 53.78,
            "thresholdP20": 69.09
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 56.9,
            "accumNorm": 101.09,
            "thresholdP10": 55.18,
            "thresholdP20": 71.93
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 56.9,
            "accumNorm": 101.09,
            "thresholdP10": 59,
            "thresholdP20": 74.45
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 57.2,
            "accumNorm": 99.81,
            "thresholdP10": 60.62,
            "thresholdP20": 78.33
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 58.4,
            "accumNorm": 100.17,
            "thresholdP10": 60.62,
            "thresholdP20": 78.56
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 58.5,
            "accumNorm": 100.14,
            "thresholdP10": 60.73,
            "thresholdP20": 78.56
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 60.2,
            "accumNorm": 100.98,
            "thresholdP10": 61.23,
            "thresholdP20": 79.29
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 60.7,
            "accumNorm": 101.84,
            "thresholdP10": 65.37,
            "thresholdP20": 79.32
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 62.2,
            "accumNorm": 100.43,
            "thresholdP10": 65.37,
            "thresholdP20": 79.32
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 63.8,
            "accumNorm": 100.67,
            "thresholdP10": 66.07,
            "thresholdP20": 79.85
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 68.6,
            "accumNorm": 104.39,
            "thresholdP10": 66.09,
            "thresholdP20": 79.97
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 68.6,
            "accumNorm": 107.76,
            "thresholdP10": 67.03,
            "thresholdP20": 80.07
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 69.5,
            "accumNorm": 107.96,
            "thresholdP10": 67.97,
            "thresholdP20": 83.61
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 72.8,
            "accumNorm": 114.13,
            "thresholdP10": 70.76,
            "thresholdP20": 87.09
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 78.4,
            "accumNorm": 116.35,
            "thresholdP10": 76.23,
            "thresholdP20": 91.58
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 88,
            "accumNorm": 116.34,
            "thresholdP10": 77.67,
            "thresholdP20": 91.71
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 88.7,
            "accumNorm": 116.88,
            "thresholdP10": 87.34,
            "thresholdP20": 94.67
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 89,
            "accumNorm": 118.39,
            "thresholdP10": 92.85,
            "thresholdP20": 96.68
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 89.1,
            "accumNorm": 119.67,
            "thresholdP10": 89,
            "thresholdP20": 99.23
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 89.3,
            "accumNorm": 122.69,
            "thresholdP10": 83.52,
            "thresholdP20": 103.61
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 89.7,
            "accumNorm": 123.1,
            "thresholdP10": 85.09,
            "thresholdP20": 104.21
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 90.1,
            "accumNorm": 125.39,
            "thresholdP10": 86.21,
            "thresholdP20": 104.39
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 90.1,
            "accumNorm": 125.99,
            "thresholdP10": 87.28,
            "thresholdP20": 104.76
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 90.1,
            "accumNorm": 127.99,
            "thresholdP10": 92.89,
            "thresholdP20": 106.07
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 90.1,
            "accumNorm": 127.74,
            "thresholdP10": 94.35,
            "thresholdP20": 108.07
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 90.1,
            "accumNorm": 128.35,
            "thresholdP10": 98.87,
            "thresholdP20": 111.26
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 90.1,
            "accumNorm": 129.39,
            "thresholdP10": 99.56,
            "thresholdP20": 115.09
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 99.7,
            "accumNorm": 131.21,
            "thresholdP10": 102.91,
            "thresholdP20": 118.22
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 101.4,
            "accumNorm": 139.11,
            "thresholdP10": 105.97,
            "thresholdP20": 119.17
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 109.7,
            "accumNorm": 144.51,
            "thresholdP10": 109.23,
            "thresholdP20": 114.8
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 115.3,
            "accumNorm": 144.49,
            "thresholdP10": 108.16,
            "thresholdP20": 113.3
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 117.5,
            "accumNorm": 144.9,
            "thresholdP10": 106.97,
            "thresholdP20": 116.09
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 117.5,
            "accumNorm": 149.13,
            "thresholdP10": 102.9,
            "thresholdP20": 117.95
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 117.5,
            "accumNorm": 152.38,
            "thresholdP10": 103.77,
            "thresholdP20": 116.28
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 117.5,
            "accumNorm": 161.31,
            "thresholdP10": 113.27,
            "thresholdP20": 119.54
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 117.5,
            "accumNorm": 169.72,
            "thresholdP10": 114.04,
            "thresholdP20": 130.4
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 120.9,
            "accumNorm": 169.74,
            "thresholdP10": 114.42,
            "thresholdP20": 138.83
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 129.3,
            "accumNorm": 173.42,
            "thresholdP10": 120.25,
            "thresholdP20": 133.26
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 139,
            "accumNorm": 175.27,
            "thresholdP10": 123.3,
            "thresholdP20": 133.91
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 140.8,
            "accumNorm": 179.51,
            "thresholdP10": 116.03,
            "thresholdP20": 146.18
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 142.9,
            "accumNorm": 185.71,
            "thresholdP10": 112.06,
            "thresholdP20": 152.71
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 149.8,
            "accumNorm": 188.93,
            "thresholdP10": 118.49,
            "thresholdP20": 157.34
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 160.9,
            "accumNorm": 190.16,
            "thresholdP10": 120.11,
            "thresholdP20": 158.96
          }
        ]
      }
    }
  },
  {
    "id": "moho",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "MOHO",
    "distrito": "MOHO",
    "lat": -15.3611,
    "lon": -69.4989,
    "altitud": 3840,
    "svgX": 529.8,
    "svgY": 362.3,
    "celdaPisco": {
      "lat": -15.35,
      "lon": -69.45,
      "distKm": 5.39,
      "latIdx": 173,
      "lonIdx": 119
    },
    "windows": {
      "30": {
        "accumObs": 109,
        "accumNorm": 133.8,
        "anomalyPct": -18.5,
        "percentile": 30.8,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 23.1,
          "correlacionVentana": 0.913,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 0.1,
            "accumNorm": 64.08,
            "thresholdP10": 21.13,
            "thresholdP20": 32.92
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 0.3,
            "accumNorm": 64.86,
            "thresholdP10": 21.19,
            "thresholdP20": 31.12
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 1.4,
            "accumNorm": 65.53,
            "thresholdP10": 22.38,
            "thresholdP20": 35.17
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 3.3,
            "accumNorm": 65.18,
            "thresholdP10": 21.98,
            "thresholdP20": 35.61
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 8.4,
            "accumNorm": 61.94,
            "thresholdP10": 21.97,
            "thresholdP20": 35.6
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 8.4,
            "accumNorm": 64.63,
            "thresholdP10": 21.35,
            "thresholdP20": 36.39
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 8.5,
            "accumNorm": 69.27,
            "thresholdP10": 28.72,
            "thresholdP20": 40.94
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 8.7,
            "accumNorm": 69.22,
            "thresholdP10": 29.51,
            "thresholdP20": 43.07
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 8.8,
            "accumNorm": 74.29,
            "thresholdP10": 23.53,
            "thresholdP20": 45.45
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 8.8,
            "accumNorm": 75.05,
            "thresholdP10": 25.07,
            "thresholdP20": 48.96
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 8.8,
            "accumNorm": 78.38,
            "thresholdP10": 36.86,
            "thresholdP20": 49.36
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 8.8,
            "accumNorm": 78.35,
            "thresholdP10": 37.72,
            "thresholdP20": 50.25
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 8.8,
            "accumNorm": 80.82,
            "thresholdP10": 36.09,
            "thresholdP20": 49.08
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 8.8,
            "accumNorm": 84.88,
            "thresholdP10": 38.99,
            "thresholdP20": 49.57
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 20.2,
            "accumNorm": 85,
            "thresholdP10": 41.43,
            "thresholdP20": 51.93
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 20.2,
            "accumNorm": 83.14,
            "thresholdP10": 44.93,
            "thresholdP20": 56.83
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 20.7,
            "accumNorm": 82.74,
            "thresholdP10": 45.34,
            "thresholdP20": 57.8
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 20.8,
            "accumNorm": 82.49,
            "thresholdP10": 57.83,
            "thresholdP20": 61.56
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 21.3,
            "accumNorm": 82.57,
            "thresholdP10": 60.6,
            "thresholdP20": 64.04
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 23.3,
            "accumNorm": 93.77,
            "thresholdP10": 61.12,
            "thresholdP20": 69.41
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 23.3,
            "accumNorm": 93.96,
            "thresholdP10": 62.28,
            "thresholdP20": 69.32
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 23.4,
            "accumNorm": 101.36,
            "thresholdP10": 58.82,
            "thresholdP20": 77.29
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 23.5,
            "accumNorm": 106.47,
            "thresholdP10": 59.11,
            "thresholdP20": 80.05
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 42.9,
            "accumNorm": 113.62,
            "thresholdP10": 58.61,
            "thresholdP20": 81.57
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 44.8,
            "accumNorm": 116.65,
            "thresholdP10": 53.46,
            "thresholdP20": 74.96
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 50.6,
            "accumNorm": 118.07,
            "thresholdP10": 55.78,
            "thresholdP20": 75.18
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 84.4,
            "accumNorm": 118.25,
            "thresholdP10": 67.57,
            "thresholdP20": 86.15
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 85.4,
            "accumNorm": 128.19,
            "thresholdP10": 61.11,
            "thresholdP20": 92.08
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 92.1,
            "accumNorm": 133.02,
            "thresholdP10": 71.8,
            "thresholdP20": 91.72
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 109,
            "accumNorm": 133.75,
            "thresholdP10": 71.2,
            "thresholdP20": 96.09
          }
        ]
      },
      "60": {
        "accumObs": 147.8,
        "accumNorm": 197.7,
        "anomalyPct": -25.3,
        "percentile": 22.7,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 23.1,
          "correlacionVentana": 0.942,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.1,
            "accumNorm": 85.95,
            "thresholdP10": 46.85,
            "thresholdP20": 55.31
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0.1,
            "accumNorm": 89.88,
            "thresholdP10": 46.84,
            "thresholdP20": 55.94
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0.4,
            "accumNorm": 89.51,
            "thresholdP10": 46.83,
            "thresholdP20": 55.99
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0.4,
            "accumNorm": 87.68,
            "thresholdP10": 46.86,
            "thresholdP20": 55.92
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0.5,
            "accumNorm": 88.6,
            "thresholdP10": 53.3,
            "thresholdP20": 64.04
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 1,
            "accumNorm": 89.13,
            "thresholdP10": 54.36,
            "thresholdP20": 65.48
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 10.6,
            "accumNorm": 89.13,
            "thresholdP10": 54.34,
            "thresholdP20": 67.67
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 10.6,
            "accumNorm": 86.93,
            "thresholdP10": 54.77,
            "thresholdP20": 67.78
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 11.4,
            "accumNorm": 89.82,
            "thresholdP10": 53.5,
            "thresholdP20": 66.86
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 11.6,
            "accumNorm": 88.45,
            "thresholdP10": 53.24,
            "thresholdP20": 67.8
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 12.1,
            "accumNorm": 87,
            "thresholdP10": 53.07,
            "thresholdP20": 67.84
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 12.6,
            "accumNorm": 90.05,
            "thresholdP10": 57.97,
            "thresholdP20": 70.86
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 12.6,
            "accumNorm": 92.24,
            "thresholdP10": 59.97,
            "thresholdP20": 70.24
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 12.6,
            "accumNorm": 88.2,
            "thresholdP10": 60.36,
            "thresholdP20": 69.63
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 12.7,
            "accumNorm": 87.04,
            "thresholdP10": 66.09,
            "thresholdP20": 70.35
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 12.8,
            "accumNorm": 95.85,
            "thresholdP10": 70.42,
            "thresholdP20": 74.48
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 15.6,
            "accumNorm": 94.35,
            "thresholdP10": 70.2,
            "thresholdP20": 72.69
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 15.9,
            "accumNorm": 94.85,
            "thresholdP10": 70.5,
            "thresholdP20": 76.86
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 15.9,
            "accumNorm": 98.48,
            "thresholdP10": 71.91,
            "thresholdP20": 79.51
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 15.9,
            "accumNorm": 101.88,
            "thresholdP10": 71.86,
            "thresholdP20": 80.66
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 16,
            "accumNorm": 103.44,
            "thresholdP10": 70.65,
            "thresholdP20": 79.33
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 16.3,
            "accumNorm": 101.48,
            "thresholdP10": 66.85,
            "thresholdP20": 79.25
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 16.4,
            "accumNorm": 100.93,
            "thresholdP10": 68.69,
            "thresholdP20": 79.04
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 20.9,
            "accumNorm": 100.84,
            "thresholdP10": 68.68,
            "thresholdP20": 78.76
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 22.3,
            "accumNorm": 99.97,
            "thresholdP10": 72.37,
            "thresholdP20": 79.26
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 24.3,
            "accumNorm": 102.54,
            "thresholdP10": 67.32,
            "thresholdP20": 74.32
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 26.5,
            "accumNorm": 105.25,
            "thresholdP10": 66.06,
            "thresholdP20": 76.71
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 29.6,
            "accumNorm": 111.63,
            "thresholdP10": 69.41,
            "thresholdP20": 78.87
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 31,
            "accumNorm": 111.39,
            "thresholdP10": 70.89,
            "thresholdP20": 84.39
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 38.8,
            "accumNorm": 110.14,
            "thresholdP10": 71.4,
            "thresholdP20": 84.54
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 38.9,
            "accumNorm": 110.29,
            "thresholdP10": 66.3,
            "thresholdP20": 90.28
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 39.1,
            "accumNorm": 109.85,
            "thresholdP10": 67.08,
            "thresholdP20": 89.01
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 40.2,
            "accumNorm": 111.15,
            "thresholdP10": 79.95,
            "thresholdP20": 92.63
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 42.1,
            "accumNorm": 112.7,
            "thresholdP10": 78.97,
            "thresholdP20": 88.93
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 47.2,
            "accumNorm": 117.39,
            "thresholdP10": 62.86,
            "thresholdP20": 85.27
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 47.2,
            "accumNorm": 124.7,
            "thresholdP10": 63.61,
            "thresholdP20": 84.38
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 47.3,
            "accumNorm": 129.13,
            "thresholdP10": 63.83,
            "thresholdP20": 90.31
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 47.4,
            "accumNorm": 128.77,
            "thresholdP10": 62.55,
            "thresholdP20": 87.38
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 47.5,
            "accumNorm": 134.69,
            "thresholdP10": 66.95,
            "thresholdP20": 85.75
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 47.6,
            "accumNorm": 132.15,
            "thresholdP10": 69.36,
            "thresholdP20": 84.58
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 47.6,
            "accumNorm": 132.81,
            "thresholdP10": 75.14,
            "thresholdP20": 88.07
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 47.6,
            "accumNorm": 129.8,
            "thresholdP10": 82.58,
            "thresholdP20": 93.23
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 47.6,
            "accumNorm": 129.87,
            "thresholdP10": 81.08,
            "thresholdP20": 95.05
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 47.6,
            "accumNorm": 133.42,
            "thresholdP10": 78.69,
            "thresholdP20": 93.36
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 59,
            "accumNorm": 134.37,
            "thresholdP10": 71.78,
            "thresholdP20": 96.71
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 59,
            "accumNorm": 133.64,
            "thresholdP10": 75.89,
            "thresholdP20": 98.94
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 59.5,
            "accumNorm": 140.95,
            "thresholdP10": 84.37,
            "thresholdP20": 96.15
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 59.6,
            "accumNorm": 142.08,
            "thresholdP10": 88.99,
            "thresholdP20": 101.59
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 60.1,
            "accumNorm": 143.21,
            "thresholdP10": 94.35,
            "thresholdP20": 109.14
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 62.1,
            "accumNorm": 147.96,
            "thresholdP10": 95.02,
            "thresholdP20": 110.59
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 62.1,
            "accumNorm": 143.49,
            "thresholdP10": 97.83,
            "thresholdP20": 111.86
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 62.2,
            "accumNorm": 145.3,
            "thresholdP10": 102.21,
            "thresholdP20": 114.39
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 62.3,
            "accumNorm": 155.89,
            "thresholdP10": 104.13,
            "thresholdP20": 115.09
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 81.7,
            "accumNorm": 168.36,
            "thresholdP10": 104.15,
            "thresholdP20": 115.56
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 83.6,
            "accumNorm": 186.8,
            "thresholdP10": 107.7,
            "thresholdP20": 122.83
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 89.4,
            "accumNorm": 185.05,
            "thresholdP10": 111.36,
            "thresholdP20": 122.21
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 123.2,
            "accumNorm": 187.45,
            "thresholdP10": 113.78,
            "thresholdP20": 127.02
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 124.2,
            "accumNorm": 191.06,
            "thresholdP10": 115.94,
            "thresholdP20": 130.47
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 130.9,
            "accumNorm": 193.86,
            "thresholdP10": 122.39,
            "thresholdP20": 135.1
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 147.8,
            "accumNorm": 197.74,
            "thresholdP10": 123.3,
            "thresholdP20": 136.43
          }
        ]
      },
      "90": {
        "accumObs": 196.7,
        "accumNorm": 248.2,
        "anomalyPct": -20.7,
        "percentile": 21.8,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 23.1,
          "correlacionVentana": 0.95,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0,
            "accumNorm": 50.2,
            "thresholdP10": 14.51,
            "thresholdP20": 23.9
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0,
            "accumNorm": 52.57,
            "thresholdP10": 14.81,
            "thresholdP20": 24.42
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0,
            "accumNorm": 53.04,
            "thresholdP10": 14.83,
            "thresholdP20": 24.56
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.1,
            "accumNorm": 56.38,
            "thresholdP10": 14.84,
            "thresholdP20": 24.58
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 0.1,
            "accumNorm": 58.08,
            "thresholdP10": 21.84,
            "thresholdP20": 26.65
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 2.4,
            "accumNorm": 61.76,
            "thresholdP10": 22.01,
            "thresholdP20": 27.1
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 4.9,
            "accumNorm": 62.77,
            "thresholdP10": 23.2,
            "thresholdP20": 28.74
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 14,
            "accumNorm": 64.59,
            "thresholdP10": 23.36,
            "thresholdP20": 28.79
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 14,
            "accumNorm": 65.35,
            "thresholdP10": 23.21,
            "thresholdP20": 28.81
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 14,
            "accumNorm": 66.67,
            "thresholdP10": 25.03,
            "thresholdP20": 32.72
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 14,
            "accumNorm": 68.84,
            "thresholdP10": 27.84,
            "thresholdP20": 35.35
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 23.7,
            "accumNorm": 68.99,
            "thresholdP10": 30.48,
            "thresholdP20": 39.87
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 26.4,
            "accumNorm": 70.21,
            "thresholdP10": 30.49,
            "thresholdP20": 39.87
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 26.5,
            "accumNorm": 71.73,
            "thresholdP10": 30.5,
            "thresholdP20": 39.87
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 26.7,
            "accumNorm": 72.25,
            "thresholdP10": 37.26,
            "thresholdP20": 43.24
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 32.2,
            "accumNorm": 72.25,
            "thresholdP10": 37.42,
            "thresholdP20": 43.47
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 32.4,
            "accumNorm": 72.27,
            "thresholdP10": 37.62,
            "thresholdP20": 43.3
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 32.4,
            "accumNorm": 73.47,
            "thresholdP10": 39.03,
            "thresholdP20": 43.41
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 32.4,
            "accumNorm": 73.76,
            "thresholdP10": 40.38,
            "thresholdP20": 45.22
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 32.4,
            "accumNorm": 73.68,
            "thresholdP10": 40.49,
            "thresholdP20": 45.79
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 32.5,
            "accumNorm": 74.28,
            "thresholdP10": 43.94,
            "thresholdP20": 47.44
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 33.1,
            "accumNorm": 74.52,
            "thresholdP10": 47.23,
            "thresholdP20": 50.25
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 33.9,
            "accumNorm": 78.61,
            "thresholdP10": 47.47,
            "thresholdP20": 54.04
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 45.5,
            "accumNorm": 77.81,
            "thresholdP10": 47.53,
            "thresholdP20": 54.65
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 47.8,
            "accumNorm": 79.82,
            "thresholdP10": 47.49,
            "thresholdP20": 55.12
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 47.9,
            "accumNorm": 88.63,
            "thresholdP10": 47.49,
            "thresholdP20": 57.28
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 48,
            "accumNorm": 91.88,
            "thresholdP10": 47.49,
            "thresholdP20": 57.28
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 48.4,
            "accumNorm": 94.32,
            "thresholdP10": 50.07,
            "thresholdP20": 58.08
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 48.9,
            "accumNorm": 97.2,
            "thresholdP10": 50.74,
            "thresholdP20": 60.09
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 48.9,
            "accumNorm": 97.84,
            "thresholdP10": 50.86,
            "thresholdP20": 63.5
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 49,
            "accumNorm": 97.99,
            "thresholdP10": 51.8,
            "thresholdP20": 65.98
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 49,
            "accumNorm": 102.38,
            "thresholdP10": 56.18,
            "thresholdP20": 66.86
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 49.4,
            "accumNorm": 102.41,
            "thresholdP10": 56.44,
            "thresholdP20": 68.07
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 49.4,
            "accumNorm": 101.36,
            "thresholdP10": 56.49,
            "thresholdP20": 68.26
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 49.5,
            "accumNorm": 103.24,
            "thresholdP10": 56.49,
            "thresholdP20": 68.84
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 49.9,
            "accumNorm": 103.16,
            "thresholdP10": 57.57,
            "thresholdP20": 70.48
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 59.5,
            "accumNorm": 103.14,
            "thresholdP10": 57.56,
            "thresholdP20": 79.32
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 59.5,
            "accumNorm": 103.34,
            "thresholdP10": 58.04,
            "thresholdP20": 79.17
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 60.4,
            "accumNorm": 106.72,
            "thresholdP10": 58.03,
            "thresholdP20": 81.05
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 60.5,
            "accumNorm": 107.01,
            "thresholdP10": 68.06,
            "thresholdP20": 82.44
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 61,
            "accumNorm": 107.11,
            "thresholdP10": 68.3,
            "thresholdP20": 82.44
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 61.5,
            "accumNorm": 107.97,
            "thresholdP10": 69.91,
            "thresholdP20": 82.52
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 61.5,
            "accumNorm": 108.92,
            "thresholdP10": 70.49,
            "thresholdP20": 82.51
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 61.5,
            "accumNorm": 109.15,
            "thresholdP10": 74.38,
            "thresholdP20": 82.51
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 61.6,
            "accumNorm": 112.52,
            "thresholdP10": 76.59,
            "thresholdP20": 82.64
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 61.8,
            "accumNorm": 113.89,
            "thresholdP10": 81.3,
            "thresholdP20": 89.31
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 64.5,
            "accumNorm": 122.98,
            "thresholdP10": 81.44,
            "thresholdP20": 89.92
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 64.8,
            "accumNorm": 119.53,
            "thresholdP10": 83.12,
            "thresholdP20": 90.42
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 64.8,
            "accumNorm": 121.85,
            "thresholdP10": 84.51,
            "thresholdP20": 100.84
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 64.8,
            "accumNorm": 121.7,
            "thresholdP10": 87.04,
            "thresholdP20": 102.57
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 64.9,
            "accumNorm": 124.64,
            "thresholdP10": 91.06,
            "thresholdP20": 106.12
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 65.2,
            "accumNorm": 124.44,
            "thresholdP10": 91.11,
            "thresholdP20": 109.57
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 65.4,
            "accumNorm": 122.24,
            "thresholdP10": 87.46,
            "thresholdP20": 109.26
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 69.8,
            "accumNorm": 122.13,
            "thresholdP10": 89.33,
            "thresholdP20": 108.8
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 71.2,
            "accumNorm": 121.81,
            "thresholdP10": 97.34,
            "thresholdP20": 110.02
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 73.2,
            "accumNorm": 120.12,
            "thresholdP10": 101.54,
            "thresholdP20": 111.89
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 75.4,
            "accumNorm": 122.96,
            "thresholdP10": 101.75,
            "thresholdP20": 112.46
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 78.5,
            "accumNorm": 131.2,
            "thresholdP10": 109.31,
            "thresholdP20": 114.62
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 79.9,
            "accumNorm": 137.65,
            "thresholdP10": 109.27,
            "thresholdP20": 115.78
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 87.7,
            "accumNorm": 138.53,
            "thresholdP10": 109.16,
            "thresholdP20": 116.42
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 87.9,
            "accumNorm": 138.73,
            "thresholdP10": 108.81,
            "thresholdP20": 116.51
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 88,
            "accumNorm": 139.18,
            "thresholdP10": 108.73,
            "thresholdP20": 118.56
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 89.1,
            "accumNorm": 143.75,
            "thresholdP10": 108.66,
            "thresholdP20": 120.04
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 91,
            "accumNorm": 149.19,
            "thresholdP10": 108.66,
            "thresholdP20": 122.15
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 96.1,
            "accumNorm": 152.66,
            "thresholdP10": 108.37,
            "thresholdP20": 124.36
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 96.1,
            "accumNorm": 156.69,
            "thresholdP10": 105,
            "thresholdP20": 124.19
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 96.2,
            "accumNorm": 158.14,
            "thresholdP10": 116.31,
            "thresholdP20": 124.96
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 96.4,
            "accumNorm": 159.24,
            "thresholdP10": 116.3,
            "thresholdP20": 128.91
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 96.5,
            "accumNorm": 163.42,
            "thresholdP10": 116.42,
            "thresholdP20": 125.32
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 96.5,
            "accumNorm": 166.52,
            "thresholdP10": 116.42,
            "thresholdP20": 123.94
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 96.5,
            "accumNorm": 167.48,
            "thresholdP10": 116.97,
            "thresholdP20": 130.47
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 96.5,
            "accumNorm": 173.09,
            "thresholdP10": 120.91,
            "thresholdP20": 131.55
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 96.5,
            "accumNorm": 180.46,
            "thresholdP10": 120.94,
            "thresholdP20": 142.84
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 96.5,
            "accumNorm": 182.04,
            "thresholdP10": 121.53,
            "thresholdP20": 135.77
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 107.9,
            "accumNorm": 182.67,
            "thresholdP10": 125.63,
            "thresholdP20": 138.34
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 107.9,
            "accumNorm": 185.38,
            "thresholdP10": 127.13,
            "thresholdP20": 142.64
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 108.4,
            "accumNorm": 189.93,
            "thresholdP10": 131.85,
            "thresholdP20": 144.97
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 108.6,
            "accumNorm": 196.39,
            "thresholdP10": 132.05,
            "thresholdP20": 147.91
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 109,
            "accumNorm": 198.15,
            "thresholdP10": 142.13,
            "thresholdP20": 149.85
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 111,
            "accumNorm": 199.13,
            "thresholdP10": 143.03,
            "thresholdP20": 151.69
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 111.1,
            "accumNorm": 203.44,
            "thresholdP10": 141.89,
            "thresholdP20": 151.69
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 111.1,
            "accumNorm": 207.93,
            "thresholdP10": 142.35,
            "thresholdP20": 151.7
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 111.2,
            "accumNorm": 214.52,
            "thresholdP10": 143.79,
            "thresholdP20": 153.45
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 130.6,
            "accumNorm": 220.52,
            "thresholdP10": 148.24,
            "thresholdP20": 155.38
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 132.5,
            "accumNorm": 221.95,
            "thresholdP10": 149.47,
            "thresholdP20": 173.06
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 138.3,
            "accumNorm": 222.9,
            "thresholdP10": 150.29,
            "thresholdP20": 181.14
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 172.1,
            "accumNorm": 240.22,
            "thresholdP10": 160.76,
            "thresholdP20": 183.16
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 173.1,
            "accumNorm": 246.72,
            "thresholdP10": 165.26,
            "thresholdP20": 187.56
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 179.9,
            "accumNorm": 247.84,
            "thresholdP10": 166.11,
            "thresholdP20": 190.38
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 196.7,
            "accumNorm": 248.2,
            "thresholdP10": 163.37,
            "thresholdP20": 190.89
          }
        ]
      }
    }
  },
  {
    "id": "putina",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "SAN ANTONIO DE PUTINA",
    "distrito": "PUTINA",
    "lat": -14.9139,
    "lon": -69.8694,
    "altitud": 3878,
    "svgX": 488.9,
    "svgY": 325.2,
    "celdaPisco": {
      "lat": -14.95,
      "lon": -69.85,
      "distKm": 4.52,
      "latIdx": 169,
      "lonIdx": 115
    },
    "windows": {
      "30": {
        "accumObs": 112.2,
        "accumNorm": 110.3,
        "anomalyPct": 1.7,
        "percentile": 55.5,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 65.3,
          "correlacionVentana": 0.92,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 1.7,
            "accumNorm": 58.97,
            "thresholdP10": 21.68,
            "thresholdP20": 29.01
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 10.1,
            "accumNorm": 63.92,
            "thresholdP10": 21.75,
            "thresholdP20": 27.08
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 26.1,
            "accumNorm": 67.36,
            "thresholdP10": 26.41,
            "thresholdP20": 33.76
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 26.2,
            "accumNorm": 67.97,
            "thresholdP10": 28.54,
            "thresholdP20": 35.79
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 26.2,
            "accumNorm": 61.95,
            "thresholdP10": 28.73,
            "thresholdP20": 37.55
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 26.2,
            "accumNorm": 64.41,
            "thresholdP10": 29.77,
            "thresholdP20": 36.92
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 26.2,
            "accumNorm": 61.03,
            "thresholdP10": 31.67,
            "thresholdP20": 35.72
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 26.3,
            "accumNorm": 60.73,
            "thresholdP10": 30.41,
            "thresholdP20": 37.4
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 26.3,
            "accumNorm": 62.99,
            "thresholdP10": 32.22,
            "thresholdP20": 38.45
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 26.5,
            "accumNorm": 64.55,
            "thresholdP10": 33.84,
            "thresholdP20": 43.11
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 26.5,
            "accumNorm": 64.52,
            "thresholdP10": 34.67,
            "thresholdP20": 43.33
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 26.5,
            "accumNorm": 63.57,
            "thresholdP10": 37.95,
            "thresholdP20": 44.21
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 26.5,
            "accumNorm": 67.74,
            "thresholdP10": 41.12,
            "thresholdP20": 46.32
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 26.5,
            "accumNorm": 69.58,
            "thresholdP10": 47.23,
            "thresholdP20": 51.59
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 45.5,
            "accumNorm": 71.72,
            "thresholdP10": 46.52,
            "thresholdP20": 52.13
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 52.5,
            "accumNorm": 72.98,
            "thresholdP10": 47.54,
            "thresholdP20": 50.02
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 52.5,
            "accumNorm": 74.64,
            "thresholdP10": 50.35,
            "thresholdP20": 52.61
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 53.4,
            "accumNorm": 76.77,
            "thresholdP10": 50.75,
            "thresholdP20": 53.68
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 53.8,
            "accumNorm": 76.66,
            "thresholdP10": 51.9,
            "thresholdP20": 54.25
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 53.9,
            "accumNorm": 76.87,
            "thresholdP10": 51.92,
            "thresholdP20": 61.29
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 54,
            "accumNorm": 82.75,
            "thresholdP10": 50.8,
            "thresholdP20": 60.43
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 54,
            "accumNorm": 88.06,
            "thresholdP10": 54.26,
            "thresholdP20": 61.55
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 54.2,
            "accumNorm": 94.67,
            "thresholdP10": 56.66,
            "thresholdP20": 62.15
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 57.4,
            "accumNorm": 93.33,
            "thresholdP10": 59.6,
            "thresholdP20": 62.38
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 66.4,
            "accumNorm": 96.95,
            "thresholdP10": 61.7,
            "thresholdP20": 65.09
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 81.3,
            "accumNorm": 99.4,
            "thresholdP10": 62.8,
            "thresholdP20": 70.42
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 83.9,
            "accumNorm": 104.26,
            "thresholdP10": 69.05,
            "thresholdP20": 79.6
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 85.6,
            "accumNorm": 109.99,
            "thresholdP10": 70.94,
            "thresholdP20": 80.34
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 89.6,
            "accumNorm": 109.32,
            "thresholdP10": 73.67,
            "thresholdP20": 80.48
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 112.2,
            "accumNorm": 110.34,
            "thresholdP10": 73.9,
            "thresholdP20": 76.95
          }
        ]
      },
      "60": {
        "accumObs": 175.6,
        "accumNorm": 167.4,
        "anomalyPct": 4.9,
        "percentile": 57.7,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 65.3,
          "correlacionVentana": 0.951,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 80.27,
            "thresholdP10": 44.69,
            "thresholdP20": 53.45
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0,
            "accumNorm": 81.29,
            "thresholdP10": 44.95,
            "thresholdP20": 53.4
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0.1,
            "accumNorm": 83.67,
            "thresholdP10": 47.46,
            "thresholdP20": 58.96
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0.1,
            "accumNorm": 84.38,
            "thresholdP10": 48.86,
            "thresholdP20": 57.54
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 6.2,
            "accumNorm": 82.06,
            "thresholdP10": 49.78,
            "thresholdP20": 59.19
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 6.6,
            "accumNorm": 82.31,
            "thresholdP10": 49.84,
            "thresholdP20": 61.55
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 7.3,
            "accumNorm": 86.78,
            "thresholdP10": 49.25,
            "thresholdP20": 66.38
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 29.2,
            "accumNorm": 86.83,
            "thresholdP10": 48.93,
            "thresholdP20": 67.34
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 31.7,
            "accumNorm": 86.45,
            "thresholdP10": 48.71,
            "thresholdP20": 69.28
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 31.8,
            "accumNorm": 86.45,
            "thresholdP10": 48.62,
            "thresholdP20": 68.43
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 32,
            "accumNorm": 88.92,
            "thresholdP10": 48.58,
            "thresholdP20": 67.79
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 34.4,
            "accumNorm": 88.54,
            "thresholdP10": 49.14,
            "thresholdP20": 67.3
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 34.4,
            "accumNorm": 89.9,
            "thresholdP10": 52.44,
            "thresholdP20": 67.41
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 34.4,
            "accumNorm": 93.54,
            "thresholdP10": 57.22,
            "thresholdP20": 67.79
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 34.5,
            "accumNorm": 93.94,
            "thresholdP10": 57.3,
            "thresholdP20": 69.64
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 34.7,
            "accumNorm": 94.66,
            "thresholdP10": 57.48,
            "thresholdP20": 68.95
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 34.9,
            "accumNorm": 98.91,
            "thresholdP10": 58.39,
            "thresholdP20": 68.77
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 35,
            "accumNorm": 98.59,
            "thresholdP10": 62.71,
            "thresholdP20": 68.72
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 35,
            "accumNorm": 99.51,
            "thresholdP10": 66.5,
            "thresholdP20": 69.43
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 35,
            "accumNorm": 97.57,
            "thresholdP10": 68.74,
            "thresholdP20": 72.45
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 38.3,
            "accumNorm": 98.87,
            "thresholdP10": 70.15,
            "thresholdP20": 74.39
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 43.6,
            "accumNorm": 104.37,
            "thresholdP10": 71.69,
            "thresholdP20": 78.02
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 44.5,
            "accumNorm": 104.29,
            "thresholdP10": 72.93,
            "thresholdP20": 77.71
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 55.4,
            "accumNorm": 101.26,
            "thresholdP10": 73.68,
            "thresholdP20": 77.62
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 55.7,
            "accumNorm": 99.8,
            "thresholdP10": 73.09,
            "thresholdP20": 81.12
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 57.6,
            "accumNorm": 97.72,
            "thresholdP10": 69.27,
            "thresholdP20": 81.8
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 57.7,
            "accumNorm": 98.18,
            "thresholdP10": 70.26,
            "thresholdP20": 83.72
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 62.7,
            "accumNorm": 99.86,
            "thresholdP10": 69.48,
            "thresholdP20": 84.64
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 62.7,
            "accumNorm": 106.21,
            "thresholdP10": 72.73,
            "thresholdP20": 87.66
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 63.5,
            "accumNorm": 105.25,
            "thresholdP10": 72.94,
            "thresholdP20": 87.98
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 65.1,
            "accumNorm": 108.05,
            "thresholdP10": 76.56,
            "thresholdP20": 82.24
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 73.6,
            "accumNorm": 116.15,
            "thresholdP10": 77.74,
            "thresholdP20": 82.06
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 89.6,
            "accumNorm": 120.61,
            "thresholdP10": 80.09,
            "thresholdP20": 85.45
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 89.6,
            "accumNorm": 119.86,
            "thresholdP10": 80.33,
            "thresholdP20": 89.34
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 89.6,
            "accumNorm": 119.6,
            "thresholdP10": 80.62,
            "thresholdP20": 90.21
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 89.6,
            "accumNorm": 116.04,
            "thresholdP10": 80.33,
            "thresholdP20": 90.79
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 89.7,
            "accumNorm": 122.57,
            "thresholdP10": 78.41,
            "thresholdP20": 91.76
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 89.8,
            "accumNorm": 124.09,
            "thresholdP10": 79.4,
            "thresholdP20": 92.08
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 89.8,
            "accumNorm": 128.14,
            "thresholdP10": 84.61,
            "thresholdP20": 92.86
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 89.9,
            "accumNorm": 127.89,
            "thresholdP10": 83.98,
            "thresholdP20": 92.59
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 89.9,
            "accumNorm": 134.1,
            "thresholdP10": 82.71,
            "thresholdP20": 90.46
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 89.9,
            "accumNorm": 130.56,
            "thresholdP10": 82.27,
            "thresholdP20": 91.83
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 89.9,
            "accumNorm": 134.65,
            "thresholdP10": 82.41,
            "thresholdP20": 94.65
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 90,
            "accumNorm": 137.3,
            "thresholdP10": 85.33,
            "thresholdP20": 94.29
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 108.9,
            "accumNorm": 136.53,
            "thresholdP10": 89.39,
            "thresholdP20": 95.38
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 116,
            "accumNorm": 139.32,
            "thresholdP10": 82.21,
            "thresholdP20": 98.62
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 116,
            "accumNorm": 137.87,
            "thresholdP10": 89.07,
            "thresholdP20": 98.96
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 116.9,
            "accumNorm": 135.47,
            "thresholdP10": 84.43,
            "thresholdP20": 103.57
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 117.3,
            "accumNorm": 139.86,
            "thresholdP10": 83.3,
            "thresholdP20": 104.19
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 117.4,
            "accumNorm": 142.43,
            "thresholdP10": 86.29,
            "thresholdP20": 107.58
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 117.5,
            "accumNorm": 148.65,
            "thresholdP10": 86.02,
            "thresholdP20": 113.12
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 117.5,
            "accumNorm": 149.72,
            "thresholdP10": 86.41,
            "thresholdP20": 113.96
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 117.7,
            "accumNorm": 150.63,
            "thresholdP10": 88.94,
            "thresholdP20": 115.06
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 120.8,
            "accumNorm": 156.52,
            "thresholdP10": 99.86,
            "thresholdP20": 114.97
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 129.9,
            "accumNorm": 158.03,
            "thresholdP10": 103.59,
            "thresholdP20": 118.95
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 144.7,
            "accumNorm": 157.57,
            "thresholdP10": 110.54,
            "thresholdP20": 121.46
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 147.3,
            "accumNorm": 166.28,
            "thresholdP10": 114.19,
            "thresholdP20": 125.38
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 149,
            "accumNorm": 166.42,
            "thresholdP10": 113.32,
            "thresholdP20": 137.02
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 153,
            "accumNorm": 168.74,
            "thresholdP10": 119.72,
            "thresholdP20": 136.36
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 175.6,
            "accumNorm": 167.41,
            "thresholdP10": 124.26,
            "thresholdP20": 137.36
          }
        ]
      },
      "90": {
        "accumObs": 225.3,
        "accumNorm": 217.6,
        "anomalyPct": 3.6,
        "percentile": 55.9,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 65.3,
          "correlacionVentana": 0.96,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.1,
            "accumNorm": 38.28,
            "thresholdP10": 13.37,
            "thresholdP20": 16.15
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.1,
            "accumNorm": 37.8,
            "thresholdP10": 14.27,
            "thresholdP20": 16.99
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.1,
            "accumNorm": 37.1,
            "thresholdP10": 14.18,
            "thresholdP20": 18.22
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.1,
            "accumNorm": 40.09,
            "thresholdP10": 14.24,
            "thresholdP20": 20.07
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 1.6,
            "accumNorm": 40.16,
            "thresholdP10": 14.51,
            "thresholdP20": 27.85
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 4.2,
            "accumNorm": 43.53,
            "thresholdP10": 14.51,
            "thresholdP20": 29.38
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 6,
            "accumNorm": 43.97,
            "thresholdP10": 14.51,
            "thresholdP20": 29.41
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 15.4,
            "accumNorm": 43.91,
            "thresholdP10": 14.23,
            "thresholdP20": 29.48
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 15.4,
            "accumNorm": 49.12,
            "thresholdP10": 14.17,
            "thresholdP20": 29.48
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 15.4,
            "accumNorm": 49.96,
            "thresholdP10": 17.92,
            "thresholdP20": 29.5
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 15.4,
            "accumNorm": 50.02,
            "thresholdP10": 19.84,
            "thresholdP20": 29.51
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 17.8,
            "accumNorm": 50.1,
            "thresholdP10": 21.16,
            "thresholdP20": 31.55
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 17.8,
            "accumNorm": 51.32,
            "thresholdP10": 25.61,
            "thresholdP20": 31.56
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 17.9,
            "accumNorm": 55.93,
            "thresholdP10": 25.61,
            "thresholdP20": 31.72
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 25.1,
            "accumNorm": 58.23,
            "thresholdP10": 25.61,
            "thresholdP20": 33.67
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 32.4,
            "accumNorm": 58.23,
            "thresholdP10": 25.93,
            "thresholdP20": 33.71
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 34.1,
            "accumNorm": 60.15,
            "thresholdP10": 31.74,
            "thresholdP20": 34.56
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 34.1,
            "accumNorm": 61.2,
            "thresholdP10": 31.88,
            "thresholdP20": 35.21
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 34.1,
            "accumNorm": 62.22,
            "thresholdP10": 34.55,
            "thresholdP20": 39.26
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 34.1,
            "accumNorm": 62.22,
            "thresholdP10": 34.83,
            "thresholdP20": 39.65
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 34.1,
            "accumNorm": 64.5,
            "thresholdP10": 36.56,
            "thresholdP20": 42.31
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 34.8,
            "accumNorm": 65.73,
            "thresholdP10": 37.62,
            "thresholdP20": 43.76
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 36.1,
            "accumNorm": 66.29,
            "thresholdP10": 37.87,
            "thresholdP20": 45.85
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 38.1,
            "accumNorm": 70.24,
            "thresholdP10": 37.9,
            "thresholdP20": 46.25
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 41.4,
            "accumNorm": 73.88,
            "thresholdP10": 37.97,
            "thresholdP20": 46.66
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 42,
            "accumNorm": 76.89,
            "thresholdP10": 38.06,
            "thresholdP20": 46.63
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 44.1,
            "accumNorm": 79.68,
            "thresholdP10": 41.27,
            "thresholdP20": 46.62
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 44.8,
            "accumNorm": 83.23,
            "thresholdP10": 43.73,
            "thresholdP20": 52.26
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 49.6,
            "accumNorm": 83.3,
            "thresholdP10": 43.69,
            "thresholdP20": 52.67
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 49.7,
            "accumNorm": 87.32,
            "thresholdP10": 47.61,
            "thresholdP20": 56.63
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 49.7,
            "accumNorm": 87.32,
            "thresholdP10": 48.69,
            "thresholdP20": 62
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 49.7,
            "accumNorm": 88.91,
            "thresholdP10": 51.41,
            "thresholdP20": 62.43
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 49.8,
            "accumNorm": 92.91,
            "thresholdP10": 51.69,
            "thresholdP20": 66.24
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 49.8,
            "accumNorm": 93.56,
            "thresholdP10": 52.63,
            "thresholdP20": 66.29
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 55.9,
            "accumNorm": 95.7,
            "thresholdP10": 53.38,
            "thresholdP20": 67.98
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 56.3,
            "accumNorm": 98.53,
            "thresholdP10": 53.46,
            "thresholdP20": 72.09
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 57,
            "accumNorm": 101.22,
            "thresholdP10": 53.46,
            "thresholdP20": 73.99
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 78.9,
            "accumNorm": 105.22,
            "thresholdP10": 53.46,
            "thresholdP20": 76.34
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 81.4,
            "accumNorm": 105.96,
            "thresholdP10": 56.34,
            "thresholdP20": 76.83
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 81.5,
            "accumNorm": 105.97,
            "thresholdP10": 56.54,
            "thresholdP20": 77.9
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 81.8,
            "accumNorm": 106.05,
            "thresholdP10": 57.62,
            "thresholdP20": 77.94
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 84.1,
            "accumNorm": 106.08,
            "thresholdP10": 59.62,
            "thresholdP20": 77.99
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 84.1,
            "accumNorm": 106.92,
            "thresholdP10": 59.76,
            "thresholdP20": 78.34
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 84.1,
            "accumNorm": 106.34,
            "thresholdP10": 64.55,
            "thresholdP20": 82.02
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 84.2,
            "accumNorm": 109.93,
            "thresholdP10": 65.97,
            "thresholdP20": 83.89
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 84.4,
            "accumNorm": 111.59,
            "thresholdP10": 66.79,
            "thresholdP20": 88.13
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 84.6,
            "accumNorm": 115.67,
            "thresholdP10": 71.08,
            "thresholdP20": 88.37
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 84.7,
            "accumNorm": 116.24,
            "thresholdP10": 74.09,
            "thresholdP20": 88.4
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 84.7,
            "accumNorm": 117.23,
            "thresholdP10": 78.47,
            "thresholdP20": 94.81
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 84.7,
            "accumNorm": 121.67,
            "thresholdP10": 79.37,
            "thresholdP20": 94.97
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 88,
            "accumNorm": 122.68,
            "thresholdP10": 79.68,
            "thresholdP20": 97.29
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 93.3,
            "accumNorm": 122.66,
            "thresholdP10": 79.85,
            "thresholdP20": 97.89
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 94.2,
            "accumNorm": 122.92,
            "thresholdP10": 82.17,
            "thresholdP20": 98.61
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 105.2,
            "accumNorm": 126.32,
            "thresholdP10": 84.66,
            "thresholdP20": 99.17
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 105.4,
            "accumNorm": 126.46,
            "thresholdP10": 90.01,
            "thresholdP20": 99.23
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 107.4,
            "accumNorm": 126.56,
            "thresholdP10": 90.27,
            "thresholdP20": 100.92
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 107.4,
            "accumNorm": 129.56,
            "thresholdP10": 91.02,
            "thresholdP20": 101.17
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 112.4,
            "accumNorm": 129.71,
            "thresholdP10": 91.66,
            "thresholdP20": 105.08
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 112.4,
            "accumNorm": 133.66,
            "thresholdP10": 96.17,
            "thresholdP20": 104.38
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 113.2,
            "accumNorm": 133.34,
            "thresholdP10": 99.52,
            "thresholdP20": 108.19
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 114.8,
            "accumNorm": 136.64,
            "thresholdP10": 100.06,
            "thresholdP20": 111.82
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 123.3,
            "accumNorm": 140.1,
            "thresholdP10": 104.63,
            "thresholdP20": 113.99
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 139.3,
            "accumNorm": 143.31,
            "thresholdP10": 102.6,
            "thresholdP20": 115.89
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 139.3,
            "accumNorm": 143.88,
            "thresholdP10": 106.91,
            "thresholdP20": 115.93
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 139.3,
            "accumNorm": 144.17,
            "thresholdP10": 107.2,
            "thresholdP20": 116
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 139.3,
            "accumNorm": 144.9,
            "thresholdP10": 114.16,
            "thresholdP20": 118.37
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 139.4,
            "accumNorm": 147.42,
            "thresholdP10": 114.13,
            "thresholdP20": 119.73
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 139.5,
            "accumNorm": 148.45,
            "thresholdP10": 115.43,
            "thresholdP20": 122.65
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 139.5,
            "accumNorm": 152.44,
            "thresholdP10": 115.56,
            "thresholdP20": 125.86
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 139.6,
            "accumNorm": 154.18,
            "thresholdP10": 115.69,
            "thresholdP20": 125.95
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 139.6,
            "accumNorm": 160.62,
            "thresholdP10": 116.38,
            "thresholdP20": 130.59
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 139.6,
            "accumNorm": 163.77,
            "thresholdP10": 117.81,
            "thresholdP20": 131.04
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 139.6,
            "accumNorm": 164.22,
            "thresholdP10": 118.94,
            "thresholdP20": 138.75
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 139.7,
            "accumNorm": 167.21,
            "thresholdP10": 119.56,
            "thresholdP20": 143.13
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 158.6,
            "accumNorm": 170.02,
            "thresholdP10": 118.24,
            "thresholdP20": 148.53
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 165.7,
            "accumNorm": 179.3,
            "thresholdP10": 117.62,
            "thresholdP20": 150.84
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 165.7,
            "accumNorm": 181.33,
            "thresholdP10": 123.77,
            "thresholdP20": 151.63
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 166.6,
            "accumNorm": 182.02,
            "thresholdP10": 123.63,
            "thresholdP20": 150.72
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 167,
            "accumNorm": 183.19,
            "thresholdP10": 123.98,
            "thresholdP20": 151.34
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 167.1,
            "accumNorm": 188.87,
            "thresholdP10": 124.56,
            "thresholdP20": 148.36
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 167.2,
            "accumNorm": 194.83,
            "thresholdP10": 125.57,
            "thresholdP20": 148.65
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 167.2,
            "accumNorm": 196.48,
            "thresholdP10": 125.28,
            "thresholdP20": 149.34
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 167.4,
            "accumNorm": 197.75,
            "thresholdP10": 130.56,
            "thresholdP20": 150.92
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 170.6,
            "accumNorm": 204.54,
            "thresholdP10": 143.12,
            "thresholdP20": 154
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 179.6,
            "accumNorm": 208.71,
            "thresholdP10": 147.98,
            "thresholdP20": 158.51
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 194.4,
            "accumNorm": 207.74,
            "thresholdP10": 154.61,
            "thresholdP20": 165.63
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 197,
            "accumNorm": 210.21,
            "thresholdP10": 161.82,
            "thresholdP20": 165.68
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 198.7,
            "accumNorm": 211.82,
            "thresholdP10": 164.55,
            "thresholdP20": 170
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 202.7,
            "accumNorm": 215.51,
            "thresholdP10": 164.83,
            "thresholdP20": 174.41
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 225.3,
            "accumNorm": 217.58,
            "thresholdP10": 163.88,
            "thresholdP20": 178.47
          }
        ]
      }
    }
  },
  {
    "id": "macusani",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "CARABAYA",
    "distrito": "MACUSANI",
    "lat": -14.0667,
    "lon": -70.4333,
    "altitud": 4315,
    "svgX": 426.7,
    "svgY": 254.8,
    "celdaPisco": {
      "lat": -14.05,
      "lon": -70.45,
      "distKm": 2.59,
      "latIdx": 160,
      "lonIdx": 109
    },
    "windows": {
      "30": {
        "accumObs": 110,
        "accumNorm": 112.3,
        "anomalyPct": -2.1,
        "percentile": 48,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 135.4,
          "correlacionVentana": 0.871,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 1.9,
            "accumNorm": 67.2,
            "thresholdP10": 31.56,
            "thresholdP20": 41.97
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 9.4,
            "accumNorm": 67.2,
            "thresholdP10": 32.69,
            "thresholdP20": 41.61
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 14.8,
            "accumNorm": 69.87,
            "thresholdP10": 39.25,
            "thresholdP20": 46.89
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 15.3,
            "accumNorm": 68.13,
            "thresholdP10": 40.49,
            "thresholdP20": 50.99
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 18.8,
            "accumNorm": 67.51,
            "thresholdP10": 41.49,
            "thresholdP20": 53.84
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 18.8,
            "accumNorm": 66.19,
            "thresholdP10": 41.96,
            "thresholdP20": 53.71
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 20.6,
            "accumNorm": 69.97,
            "thresholdP10": 43.93,
            "thresholdP20": 51.61
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 22,
            "accumNorm": 75.2,
            "thresholdP10": 48.25,
            "thresholdP20": 52.32
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 22.8,
            "accumNorm": 76.34,
            "thresholdP10": 49.43,
            "thresholdP20": 57.91
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 28.1,
            "accumNorm": 77.82,
            "thresholdP10": 50.21,
            "thresholdP20": 60.59
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 36.6,
            "accumNorm": 77.65,
            "thresholdP10": 52.75,
            "thresholdP20": 62.99
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 37,
            "accumNorm": 82.11,
            "thresholdP10": 56.91,
            "thresholdP20": 65.76
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 39.6,
            "accumNorm": 82.03,
            "thresholdP10": 54.66,
            "thresholdP20": 71.11
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 50.1,
            "accumNorm": 83.97,
            "thresholdP10": 57.52,
            "thresholdP20": 72.33
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 57.6,
            "accumNorm": 85.65,
            "thresholdP10": 59.02,
            "thresholdP20": 72.46
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 58.9,
            "accumNorm": 88.81,
            "thresholdP10": 59.1,
            "thresholdP20": 72.52
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 59.4,
            "accumNorm": 92.62,
            "thresholdP10": 65.03,
            "thresholdP20": 78.44
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 60.1,
            "accumNorm": 88.7,
            "thresholdP10": 70.74,
            "thresholdP20": 74.55
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 65.1,
            "accumNorm": 92.2,
            "thresholdP10": 72.52,
            "thresholdP20": 74.69
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 76.2,
            "accumNorm": 91.08,
            "thresholdP10": 68.48,
            "thresholdP20": 77.58
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 82.3,
            "accumNorm": 92.31,
            "thresholdP10": 67.89,
            "thresholdP20": 77.11
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 85.8,
            "accumNorm": 96.86,
            "thresholdP10": 67.72,
            "thresholdP20": 81.01
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 88.4,
            "accumNorm": 99.95,
            "thresholdP10": 68.12,
            "thresholdP20": 79.84
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 92.7,
            "accumNorm": 101.9,
            "thresholdP10": 72.44,
            "thresholdP20": 81.72
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 104,
            "accumNorm": 102.25,
            "thresholdP10": 71.67,
            "thresholdP20": 81.48
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 107.4,
            "accumNorm": 104.25,
            "thresholdP10": 71.06,
            "thresholdP20": 78.61
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 108.4,
            "accumNorm": 110.1,
            "thresholdP10": 71.88,
            "thresholdP20": 79.04
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 108.6,
            "accumNorm": 112.77,
            "thresholdP10": 72.43,
            "thresholdP20": 83.83
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 108.7,
            "accumNorm": 111.16,
            "thresholdP10": 76.03,
            "thresholdP20": 85.03
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 110,
            "accumNorm": 112.3,
            "thresholdP10": 75.48,
            "thresholdP20": 85.35
          }
        ]
      },
      "60": {
        "accumObs": 180.5,
        "accumNorm": 173.8,
        "anomalyPct": 3.9,
        "percentile": 58.6,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 135.4,
          "correlacionVentana": 0.904,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.3,
            "accumNorm": 56.26,
            "thresholdP10": 38.57,
            "thresholdP20": 45.05
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 3.4,
            "accumNorm": 59.78,
            "thresholdP10": 39.55,
            "thresholdP20": 45.05
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 5.2,
            "accumNorm": 59.19,
            "thresholdP10": 39.55,
            "thresholdP20": 45.76
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 5.6,
            "accumNorm": 60.49,
            "thresholdP10": 40.48,
            "thresholdP20": 47.19
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 6.7,
            "accumNorm": 59.75,
            "thresholdP10": 40.79,
            "thresholdP20": 49.76
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 12.9,
            "accumNorm": 66.65,
            "thresholdP10": 40.79,
            "thresholdP20": 53.4
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 19.2,
            "accumNorm": 68.57,
            "thresholdP10": 46.06,
            "thresholdP20": 53.4
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 24.5,
            "accumNorm": 72.14,
            "thresholdP10": 48.67,
            "thresholdP20": 53.13
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 28.3,
            "accumNorm": 77.04,
            "thresholdP10": 51.29,
            "thresholdP20": 53.39
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 31.2,
            "accumNorm": 74.18,
            "thresholdP10": 51.72,
            "thresholdP20": 57.04
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 34.1,
            "accumNorm": 76.53,
            "thresholdP10": 51.86,
            "thresholdP20": 58.11
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 36,
            "accumNorm": 77.41,
            "thresholdP10": 49.68,
            "thresholdP20": 59.64
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 37.1,
            "accumNorm": 84.29,
            "thresholdP10": 49.59,
            "thresholdP20": 62.15
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 37.7,
            "accumNorm": 85.33,
            "thresholdP10": 49.1,
            "thresholdP20": 63.52
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 40,
            "accumNorm": 87.43,
            "thresholdP10": 53.35,
            "thresholdP20": 66.11
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 44.6,
            "accumNorm": 91.87,
            "thresholdP10": 54,
            "thresholdP20": 66.37
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 44.8,
            "accumNorm": 92.75,
            "thresholdP10": 51.01,
            "thresholdP20": 67
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 46.2,
            "accumNorm": 95.86,
            "thresholdP10": 52.64,
            "thresholdP20": 67.3
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 46.2,
            "accumNorm": 96.72,
            "thresholdP10": 53.08,
            "thresholdP20": 68.48
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 46.2,
            "accumNorm": 99.62,
            "thresholdP10": 55.77,
            "thresholdP20": 67.31
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 50.1,
            "accumNorm": 100.15,
            "thresholdP10": 56.43,
            "thresholdP20": 68.87
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 52,
            "accumNorm": 101.03,
            "thresholdP10": 61.13,
            "thresholdP20": 69.07
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 53.3,
            "accumNorm": 101.99,
            "thresholdP10": 61.76,
            "thresholdP20": 69.91
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 57.1,
            "accumNorm": 100.68,
            "thresholdP10": 62.54,
            "thresholdP20": 68.39
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 59.6,
            "accumNorm": 102.48,
            "thresholdP10": 63.42,
            "thresholdP20": 69.41
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 62.6,
            "accumNorm": 102.93,
            "thresholdP10": 64.48,
            "thresholdP20": 68.16
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 65.1,
            "accumNorm": 104.98,
            "thresholdP10": 64.47,
            "thresholdP20": 73.24
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 68.1,
            "accumNorm": 106.14,
            "thresholdP10": 65.45,
            "thresholdP20": 75.43
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 68.3,
            "accumNorm": 109.11,
            "thresholdP10": 64.12,
            "thresholdP20": 78.75
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 70.6,
            "accumNorm": 110.69,
            "thresholdP10": 62.04,
            "thresholdP20": 80.84
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 72.5,
            "accumNorm": 111.49,
            "thresholdP10": 62.01,
            "thresholdP20": 78.68
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 80,
            "accumNorm": 115.46,
            "thresholdP10": 62.85,
            "thresholdP20": 80.52
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 85.4,
            "accumNorm": 120.46,
            "thresholdP10": 69.38,
            "thresholdP20": 87.64
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 85.9,
            "accumNorm": 123.13,
            "thresholdP10": 70.7,
            "thresholdP20": 88.32
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 89.4,
            "accumNorm": 123.79,
            "thresholdP10": 69.16,
            "thresholdP20": 90.35
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 89.4,
            "accumNorm": 121.6,
            "thresholdP10": 68.08,
            "thresholdP20": 90.44
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 91.2,
            "accumNorm": 122.05,
            "thresholdP10": 71.01,
            "thresholdP20": 93.63
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 92.6,
            "accumNorm": 123.36,
            "thresholdP10": 72.8,
            "thresholdP20": 96.06
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 93.4,
            "accumNorm": 127.99,
            "thresholdP10": 76.57,
            "thresholdP20": 102.86
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 98.7,
            "accumNorm": 128.49,
            "thresholdP10": 78.4,
            "thresholdP20": 103.47
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 107.2,
            "accumNorm": 131.26,
            "thresholdP10": 78.37,
            "thresholdP20": 104.03
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 107.5,
            "accumNorm": 132.51,
            "thresholdP10": 84.81,
            "thresholdP20": 109.95
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 110.2,
            "accumNorm": 132.79,
            "thresholdP10": 89.05,
            "thresholdP20": 108.51
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 120.7,
            "accumNorm": 136.19,
            "thresholdP10": 94.53,
            "thresholdP20": 112.17
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 128.2,
            "accumNorm": 139.83,
            "thresholdP10": 96.32,
            "thresholdP20": 116.83
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 129.5,
            "accumNorm": 142.36,
            "thresholdP10": 97.68,
            "thresholdP20": 118.34
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 129.9,
            "accumNorm": 145.17,
            "thresholdP10": 99.37,
            "thresholdP20": 119.27
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 130.7,
            "accumNorm": 146.33,
            "thresholdP10": 101.64,
            "thresholdP20": 117.54
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 135.6,
            "accumNorm": 146.99,
            "thresholdP10": 102.9,
            "thresholdP20": 118.86
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 146.8,
            "accumNorm": 148.68,
            "thresholdP10": 107.02,
            "thresholdP20": 124.62
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 152.8,
            "accumNorm": 148.76,
            "thresholdP10": 110.53,
            "thresholdP20": 127.06
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 156.4,
            "accumNorm": 149.25,
            "thresholdP10": 115.58,
            "thresholdP20": 125.71
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 159,
            "accumNorm": 150.05,
            "thresholdP10": 121.78,
            "thresholdP20": 127.1
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 163.3,
            "accumNorm": 152.45,
            "thresholdP10": 115.9,
            "thresholdP20": 127.87
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 174.6,
            "accumNorm": 155.68,
            "thresholdP10": 117.22,
            "thresholdP20": 133.73
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 178,
            "accumNorm": 157.52,
            "thresholdP10": 119.86,
            "thresholdP20": 134.14
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 179,
            "accumNorm": 162.31,
            "thresholdP10": 119.82,
            "thresholdP20": 139.39
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 179.2,
            "accumNorm": 166.9,
            "thresholdP10": 124.19,
            "thresholdP20": 140.67
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 179.3,
            "accumNorm": 166.29,
            "thresholdP10": 127.39,
            "thresholdP20": 145.09
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 180.5,
            "accumNorm": 173.83,
            "thresholdP10": 133.16,
            "thresholdP20": 149.13
          }
        ]
      },
      "90": {
        "accumObs": 254.4,
        "accumNorm": 212,
        "anomalyPct": 20,
        "percentile": 75.3,
        "catId": "SUPERAVIT_MODERADO",
        "catLabel": "Superávit Moderado",
        "catColor": "#0d9488",
        "catBg": "#ccfbf1",
        "catBorder": "#5eead4",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 135.4,
          "correlacionVentana": 0.911,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0,
            "accumNorm": 31.12,
            "thresholdP10": 12.98,
            "thresholdP20": 20.92
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.8,
            "accumNorm": 32.07,
            "thresholdP10": 13.7,
            "thresholdP20": 24.63
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.8,
            "accumNorm": 32.34,
            "thresholdP10": 14.19,
            "thresholdP20": 25.01
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 1.1,
            "accumNorm": 33.53,
            "thresholdP10": 14.16,
            "thresholdP20": 25.25
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 2.5,
            "accumNorm": 34.93,
            "thresholdP10": 15.24,
            "thresholdP20": 25.64
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 4.3,
            "accumNorm": 37.99,
            "thresholdP10": 15.63,
            "thresholdP20": 26.12
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 5.6,
            "accumNorm": 38.86,
            "thresholdP10": 15.6,
            "thresholdP20": 27.65
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 6.5,
            "accumNorm": 39.61,
            "thresholdP10": 15.76,
            "thresholdP20": 27.75
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 6.8,
            "accumNorm": 39.75,
            "thresholdP10": 15.76,
            "thresholdP20": 28.57
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 10.8,
            "accumNorm": 40.81,
            "thresholdP10": 15.76,
            "thresholdP20": 29.83
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 10.8,
            "accumNorm": 41.66,
            "thresholdP10": 25.25,
            "thresholdP20": 30.57
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 23.7,
            "accumNorm": 43.63,
            "thresholdP10": 25.3,
            "thresholdP20": 31.3
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 23.8,
            "accumNorm": 44.01,
            "thresholdP10": 26.8,
            "thresholdP20": 30.89
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 25.8,
            "accumNorm": 45.36,
            "thresholdP10": 27.22,
            "thresholdP20": 31.68
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 28.6,
            "accumNorm": 46.2,
            "thresholdP10": 27.26,
            "thresholdP20": 32.33
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 38.1,
            "accumNorm": 46.19,
            "thresholdP10": 29.88,
            "thresholdP20": 34.41
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 44.7,
            "accumNorm": 46.62,
            "thresholdP10": 30.27,
            "thresholdP20": 37.02
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 44.7,
            "accumNorm": 47.54,
            "thresholdP10": 30.67,
            "thresholdP20": 36.22
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 49.1,
            "accumNorm": 50.47,
            "thresholdP10": 30.65,
            "thresholdP20": 38.8
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 49.1,
            "accumNorm": 50.92,
            "thresholdP10": 32.81,
            "thresholdP20": 40.87
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 60.6,
            "accumNorm": 51.38,
            "thresholdP10": 32.99,
            "thresholdP20": 43.82
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 60.6,
            "accumNorm": 52.17,
            "thresholdP10": 33.27,
            "thresholdP20": 44.41
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 60.6,
            "accumNorm": 56.98,
            "thresholdP10": 34.71,
            "thresholdP20": 44.82
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 71,
            "accumNorm": 58.9,
            "thresholdP10": 35.17,
            "thresholdP20": 45.18
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 71,
            "accumNorm": 59.48,
            "thresholdP10": 35.97,
            "thresholdP20": 46.84
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 72.9,
            "accumNorm": 59.6,
            "thresholdP10": 37.78,
            "thresholdP20": 47.02
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 72.9,
            "accumNorm": 59.92,
            "thresholdP10": 37.94,
            "thresholdP20": 48.04
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 73.6,
            "accumNorm": 65.3,
            "thresholdP10": 40.38,
            "thresholdP20": 48.26
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 73.8,
            "accumNorm": 67.08,
            "thresholdP10": 43.13,
            "thresholdP20": 48.44
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 73.8,
            "accumNorm": 67.6,
            "thresholdP10": 43.13,
            "thresholdP20": 50.5
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 74.1,
            "accumNorm": 67.87,
            "thresholdP10": 44.03,
            "thresholdP20": 50.69
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 77.2,
            "accumNorm": 68.56,
            "thresholdP10": 45.97,
            "thresholdP20": 50.69
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 79.1,
            "accumNorm": 68.53,
            "thresholdP10": 46.56,
            "thresholdP20": 52.84
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 79.4,
            "accumNorm": 70.47,
            "thresholdP10": 47.97,
            "thresholdP20": 52.9
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 80.6,
            "accumNorm": 72.27,
            "thresholdP10": 48.2,
            "thresholdP20": 55.86
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 86.7,
            "accumNorm": 77.36,
            "thresholdP10": 44.55,
            "thresholdP20": 57.12
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 93.1,
            "accumNorm": 80.25,
            "thresholdP10": 48.95,
            "thresholdP20": 59.27
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 98.3,
            "accumNorm": 81.82,
            "thresholdP10": 51.88,
            "thresholdP20": 60.11
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 102.2,
            "accumNorm": 83.42,
            "thresholdP10": 54.22,
            "thresholdP20": 62.27
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 105.1,
            "accumNorm": 84.19,
            "thresholdP10": 55.12,
            "thresholdP20": 63.6
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 108,
            "accumNorm": 86.41,
            "thresholdP10": 55.41,
            "thresholdP20": 66.86
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 109.9,
            "accumNorm": 86.81,
            "thresholdP10": 56.54,
            "thresholdP20": 70.67
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 110.9,
            "accumNorm": 91.47,
            "thresholdP10": 59.3,
            "thresholdP20": 73.39
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 111.5,
            "accumNorm": 93.49,
            "thresholdP10": 60.22,
            "thresholdP20": 73.43
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 113.8,
            "accumNorm": 95.87,
            "thresholdP10": 65.87,
            "thresholdP20": 76.2
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 118.4,
            "accumNorm": 98.77,
            "thresholdP10": 67.42,
            "thresholdP20": 75.52
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 118.6,
            "accumNorm": 100.45,
            "thresholdP10": 68.23,
            "thresholdP20": 75.68
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 120,
            "accumNorm": 104.02,
            "thresholdP10": 69.34,
            "thresholdP20": 76.18
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 120,
            "accumNorm": 107.03,
            "thresholdP10": 69.43,
            "thresholdP20": 76.43
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 120,
            "accumNorm": 109.25,
            "thresholdP10": 69.76,
            "thresholdP20": 79.64
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 123.9,
            "accumNorm": 113.29,
            "thresholdP10": 69.86,
            "thresholdP20": 82.92
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 125.8,
            "accumNorm": 115.28,
            "thresholdP10": 71.07,
            "thresholdP20": 84.34
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 127.2,
            "accumNorm": 116.44,
            "thresholdP10": 71.16,
            "thresholdP20": 86.56
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 130.9,
            "accumNorm": 117.58,
            "thresholdP10": 72.71,
            "thresholdP20": 86.64
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 133.4,
            "accumNorm": 118.66,
            "thresholdP10": 74.07,
            "thresholdP20": 89.18
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 136.4,
            "accumNorm": 121.81,
            "thresholdP10": 78.54,
            "thresholdP20": 94.79
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 138.9,
            "accumNorm": 122.38,
            "thresholdP10": 80.33,
            "thresholdP20": 97.61
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 142,
            "accumNorm": 123.68,
            "thresholdP10": 80.26,
            "thresholdP20": 98.78
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 142.2,
            "accumNorm": 125.11,
            "thresholdP10": 80.22,
            "thresholdP20": 100.26
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 144.4,
            "accumNorm": 130.47,
            "thresholdP10": 80.21,
            "thresholdP20": 104.34
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 146.3,
            "accumNorm": 132.38,
            "thresholdP10": 80.2,
            "thresholdP20": 105.5
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 153.8,
            "accumNorm": 133.92,
            "thresholdP10": 80.65,
            "thresholdP20": 108.24
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 159.3,
            "accumNorm": 143.18,
            "thresholdP10": 95.8,
            "thresholdP20": 109.47
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 159.7,
            "accumNorm": 148.19,
            "thresholdP10": 96.33,
            "thresholdP20": 111.69
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 163.2,
            "accumNorm": 147.58,
            "thresholdP10": 98.85,
            "thresholdP20": 112.91
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 163.2,
            "accumNorm": 147.39,
            "thresholdP10": 100.1,
            "thresholdP20": 114.35
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 165.1,
            "accumNorm": 152.89,
            "thresholdP10": 102.55,
            "thresholdP20": 114.89
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 166.4,
            "accumNorm": 154.55,
            "thresholdP10": 106.12,
            "thresholdP20": 122.46
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 167.2,
            "accumNorm": 160.13,
            "thresholdP10": 106.26,
            "thresholdP20": 123.35
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 172.5,
            "accumNorm": 166.18,
            "thresholdP10": 108.81,
            "thresholdP20": 126.41
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 181.1,
            "accumNorm": 168.56,
            "thresholdP10": 111.07,
            "thresholdP20": 130.95
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 181.4,
            "accumNorm": 170.51,
            "thresholdP10": 112.56,
            "thresholdP20": 133.51
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 184.1,
            "accumNorm": 173.58,
            "thresholdP10": 117.02,
            "thresholdP20": 137.35
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 194.5,
            "accumNorm": 173.46,
            "thresholdP10": 121.48,
            "thresholdP20": 143.02
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 202,
            "accumNorm": 175.24,
            "thresholdP10": 125.83,
            "thresholdP20": 146.25
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 203.3,
            "accumNorm": 179.46,
            "thresholdP10": 125.95,
            "thresholdP20": 149.34
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 203.8,
            "accumNorm": 186.41,
            "thresholdP10": 130.28,
            "thresholdP20": 150.21
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 204.6,
            "accumNorm": 188.09,
            "thresholdP10": 136.91,
            "thresholdP20": 151.65
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 209.5,
            "accumNorm": 189.93,
            "thresholdP10": 139.38,
            "thresholdP20": 153.5
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 220.6,
            "accumNorm": 191.35,
            "thresholdP10": 145.97,
            "thresholdP20": 152.64
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 226.7,
            "accumNorm": 193.06,
            "thresholdP10": 150.89,
            "thresholdP20": 157.11
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 230.2,
            "accumNorm": 194.53,
            "thresholdP10": 154.77,
            "thresholdP20": 166.67
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 232.8,
            "accumNorm": 192.11,
            "thresholdP10": 161.37,
            "thresholdP20": 169.09
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 237.1,
            "accumNorm": 195.01,
            "thresholdP10": 163.99,
            "thresholdP20": 170.71
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 248.4,
            "accumNorm": 196.52,
            "thresholdP10": 164.73,
            "thresholdP20": 173.44
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 251.8,
            "accumNorm": 199.74,
            "thresholdP10": 166.84,
            "thresholdP20": 175.45
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 252.8,
            "accumNorm": 202.31,
            "thresholdP10": 168.41,
            "thresholdP20": 178.9
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 253.1,
            "accumNorm": 207.26,
            "thresholdP10": 173.69,
            "thresholdP20": 181.99
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 253.2,
            "accumNorm": 210.2,
            "thresholdP10": 175.29,
            "thresholdP20": 187.29
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 254.4,
            "accumNorm": 211.97,
            "thresholdP10": 181.92,
            "thresholdP20": 189.6
          }
        ]
      }
    }
  },
  {
    "id": "coasa",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "CARABAYA",
    "distrito": "COASA",
    "lat": -13.9989,
    "lon": -70.0211,
    "altitud": 3775,
    "svgX": 472.2,
    "svgY": 249.1,
    "celdaPisco": {
      "lat": -13.95,
      "lon": -70.05,
      "distKm": 6.27,
      "latIdx": 159,
      "lonIdx": 113
    },
    "windows": {
      "30": {
        "accumObs": 73.8,
        "accumNorm": 97.8,
        "anomalyPct": -24.5,
        "percentile": 8.9,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 374.6,
          "correlacionVentana": 0.841,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 0.5,
            "accumNorm": 66.79,
            "thresholdP10": 36.33,
            "thresholdP20": 40.19
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 5.2,
            "accumNorm": 68.47,
            "thresholdP10": 38.41,
            "thresholdP20": 40.86
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 5.5,
            "accumNorm": 71.64,
            "thresholdP10": 41.62,
            "thresholdP20": 46.95
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 5.5,
            "accumNorm": 72.68,
            "thresholdP10": 43.14,
            "thresholdP20": 47.58
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 12.7,
            "accumNorm": 73.2,
            "thresholdP10": 44.32,
            "thresholdP20": 48.82
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 12.7,
            "accumNorm": 72.83,
            "thresholdP10": 46.47,
            "thresholdP20": 47.2
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 14.9,
            "accumNorm": 75.34,
            "thresholdP10": 47.44,
            "thresholdP20": 50.18
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 16.8,
            "accumNorm": 74.08,
            "thresholdP10": 51.22,
            "thresholdP20": 52.78
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 17.8,
            "accumNorm": 75.65,
            "thresholdP10": 54.03,
            "thresholdP20": 54.62
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 22,
            "accumNorm": 77.13,
            "thresholdP10": 55.8,
            "thresholdP20": 58.29
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 29.1,
            "accumNorm": 77.41,
            "thresholdP10": 58.97,
            "thresholdP20": 61.64
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 29.1,
            "accumNorm": 78.3,
            "thresholdP10": 60.47,
            "thresholdP20": 62.77
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 31.4,
            "accumNorm": 79.47,
            "thresholdP10": 60.11,
            "thresholdP20": 63.93
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 39.4,
            "accumNorm": 79.89,
            "thresholdP10": 60.33,
            "thresholdP20": 69.44
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 46.4,
            "accumNorm": 82.18,
            "thresholdP10": 59.94,
            "thresholdP20": 70.17
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 46.4,
            "accumNorm": 82.47,
            "thresholdP10": 61.56,
            "thresholdP20": 69.29
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 46.4,
            "accumNorm": 84.16,
            "thresholdP10": 61.94,
            "thresholdP20": 70.26
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 47.3,
            "accumNorm": 82.24,
            "thresholdP10": 63.82,
            "thresholdP20": 72.56
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 52.7,
            "accumNorm": 81.62,
            "thresholdP10": 65.87,
            "thresholdP20": 73.63
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 58.6,
            "accumNorm": 82.88,
            "thresholdP10": 60.34,
            "thresholdP20": 76.19
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 60.7,
            "accumNorm": 83.1,
            "thresholdP10": 66.24,
            "thresholdP20": 74.36
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 60.7,
            "accumNorm": 84.61,
            "thresholdP10": 69.22,
            "thresholdP20": 73.21
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 60.7,
            "accumNorm": 86.27,
            "thresholdP10": 70.76,
            "thresholdP20": 75.07
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 60.7,
            "accumNorm": 87.65,
            "thresholdP10": 73.01,
            "thresholdP20": 76.75
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 71,
            "accumNorm": 85.68,
            "thresholdP10": 75.13,
            "thresholdP20": 79.35
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 71,
            "accumNorm": 89.11,
            "thresholdP10": 72.69,
            "thresholdP20": 80.69
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 72.4,
            "accumNorm": 93.28,
            "thresholdP10": 75.2,
            "thresholdP20": 81.19
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 72.4,
            "accumNorm": 95,
            "thresholdP10": 78.22,
            "thresholdP20": 82.57
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 72.4,
            "accumNorm": 97.96,
            "thresholdP10": 77.17,
            "thresholdP20": 81.86
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 73.8,
            "accumNorm": 97.78,
            "thresholdP10": 77.23,
            "thresholdP20": 86.63
          }
        ]
      },
      "60": {
        "accumObs": 132.3,
        "accumNorm": 160.2,
        "anomalyPct": -17.4,
        "percentile": 5.9,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 374.6,
          "correlacionVentana": 0.902,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 60.33,
            "thresholdP10": 42.8,
            "thresholdP20": 47.03
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 5.6,
            "accumNorm": 61.08,
            "thresholdP10": 43.36,
            "thresholdP20": 49.93
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 6.9,
            "accumNorm": 59.41,
            "thresholdP10": 43.79,
            "thresholdP20": 51.29
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 6.9,
            "accumNorm": 60.58,
            "thresholdP10": 43.81,
            "thresholdP20": 53.07
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 7.5,
            "accumNorm": 60.81,
            "thresholdP10": 44.65,
            "thresholdP20": 56.68
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 15.4,
            "accumNorm": 66.19,
            "thresholdP10": 45.87,
            "thresholdP20": 56.15
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 23,
            "accumNorm": 66.26,
            "thresholdP10": 46.68,
            "thresholdP20": 56.86
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 23,
            "accumNorm": 67.83,
            "thresholdP10": 47.9,
            "thresholdP20": 60.27
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 24.3,
            "accumNorm": 71.42,
            "thresholdP10": 49.41,
            "thresholdP20": 60.43
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 25.7,
            "accumNorm": 79.82,
            "thresholdP10": 49.88,
            "thresholdP20": 59.92
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 27.6,
            "accumNorm": 81.61,
            "thresholdP10": 51.24,
            "thresholdP20": 60.14
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 28.2,
            "accumNorm": 81.04,
            "thresholdP10": 53.68,
            "thresholdP20": 61.21
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 28.2,
            "accumNorm": 81.9,
            "thresholdP10": 53.81,
            "thresholdP20": 61.61
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 28.2,
            "accumNorm": 85.87,
            "thresholdP10": 58.3,
            "thresholdP20": 63.73
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 30.1,
            "accumNorm": 87.68,
            "thresholdP10": 59.62,
            "thresholdP20": 66.38
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 34.9,
            "accumNorm": 87.2,
            "thresholdP10": 59.64,
            "thresholdP20": 69.42
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 34.9,
            "accumNorm": 89.02,
            "thresholdP10": 59.67,
            "thresholdP20": 69.71
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 35.4,
            "accumNorm": 90.64,
            "thresholdP10": 62.19,
            "thresholdP20": 71.63
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 35.4,
            "accumNorm": 91.83,
            "thresholdP10": 60.95,
            "thresholdP20": 71.55
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 35.4,
            "accumNorm": 93.08,
            "thresholdP10": 63.26,
            "thresholdP20": 72.78
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 39.9,
            "accumNorm": 95.83,
            "thresholdP10": 64.05,
            "thresholdP20": 75.3
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 40.1,
            "accumNorm": 102.06,
            "thresholdP10": 68.28,
            "thresholdP20": 75.89
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 40.7,
            "accumNorm": 102.01,
            "thresholdP10": 69.08,
            "thresholdP20": 77.7
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 47.3,
            "accumNorm": 101.82,
            "thresholdP10": 69.41,
            "thresholdP20": 77.16
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 48.1,
            "accumNorm": 102.01,
            "thresholdP10": 68.45,
            "thresholdP20": 82.1
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 52,
            "accumNorm": 104.71,
            "thresholdP10": 68.47,
            "thresholdP20": 84.72
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 53.3,
            "accumNorm": 105.59,
            "thresholdP10": 67.35,
            "thresholdP20": 84.98
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 57,
            "accumNorm": 104.32,
            "thresholdP10": 69.84,
            "thresholdP20": 89.8
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 57,
            "accumNorm": 104.22,
            "thresholdP10": 69.67,
            "thresholdP20": 91.25
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 58.6,
            "accumNorm": 105.69,
            "thresholdP10": 67.83,
            "thresholdP20": 93.39
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 59,
            "accumNorm": 110.86,
            "thresholdP10": 67.74,
            "thresholdP20": 86.52
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 63.7,
            "accumNorm": 119.6,
            "thresholdP10": 68.21,
            "thresholdP20": 87.07
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 64.1,
            "accumNorm": 125.73,
            "thresholdP10": 75.21,
            "thresholdP20": 87.97
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 64.1,
            "accumNorm": 129.6,
            "thresholdP10": 75.26,
            "thresholdP20": 85.54
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 71.3,
            "accumNorm": 129.74,
            "thresholdP10": 76.81,
            "thresholdP20": 84.09
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 71.3,
            "accumNorm": 131.09,
            "thresholdP10": 76.95,
            "thresholdP20": 87.07
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 73.4,
            "accumNorm": 131.72,
            "thresholdP10": 78.41,
            "thresholdP20": 88.71
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 75.4,
            "accumNorm": 132.24,
            "thresholdP10": 82.81,
            "thresholdP20": 93.6
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 76.3,
            "accumNorm": 134.33,
            "thresholdP10": 87.59,
            "thresholdP20": 93.88
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 80.5,
            "accumNorm": 132.92,
            "thresholdP10": 88.9,
            "thresholdP20": 95.07
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 87.6,
            "accumNorm": 132.91,
            "thresholdP10": 92.18,
            "thresholdP20": 97.17
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 87.6,
            "accumNorm": 132.29,
            "thresholdP10": 91.31,
            "thresholdP20": 99.03
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 90,
            "accumNorm": 135.2,
            "thresholdP10": 95.15,
            "thresholdP20": 100.03
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 98,
            "accumNorm": 138.97,
            "thresholdP10": 95.49,
            "thresholdP20": 106.83
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 104.9,
            "accumNorm": 141.73,
            "thresholdP10": 95.4,
            "thresholdP20": 108
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 104.9,
            "accumNorm": 143.51,
            "thresholdP10": 97.93,
            "thresholdP20": 111.28
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 104.9,
            "accumNorm": 144.28,
            "thresholdP10": 100.81,
            "thresholdP20": 114.37
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 105.8,
            "accumNorm": 145.48,
            "thresholdP10": 101.66,
            "thresholdP20": 115.93
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 111.2,
            "accumNorm": 145.22,
            "thresholdP10": 103.49,
            "thresholdP20": 115.39
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 117.1,
            "accumNorm": 146.41,
            "thresholdP10": 107.97,
            "thresholdP20": 119.07
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 119.3,
            "accumNorm": 148.7,
            "thresholdP10": 110.4,
            "thresholdP20": 119.58
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 119.3,
            "accumNorm": 147.67,
            "thresholdP10": 113.68,
            "thresholdP20": 122.52
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 119.3,
            "accumNorm": 146.28,
            "thresholdP10": 117.81,
            "thresholdP20": 123.53
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 119.3,
            "accumNorm": 147.75,
            "thresholdP10": 121.31,
            "thresholdP20": 125.54
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 129.6,
            "accumNorm": 150.13,
            "thresholdP10": 122.7,
            "thresholdP20": 128.56
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 129.6,
            "accumNorm": 152.51,
            "thresholdP10": 125.07,
            "thresholdP20": 130.35
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 131,
            "accumNorm": 157.4,
            "thresholdP10": 129.13,
            "thresholdP20": 132.44
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 131,
            "accumNorm": 159.3,
            "thresholdP10": 128.44,
            "thresholdP20": 134.32
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 131,
            "accumNorm": 160.85,
            "thresholdP10": 132.69,
            "thresholdP20": 137.92
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 132.3,
            "accumNorm": 160.2,
            "thresholdP10": 138.18,
            "thresholdP20": 142.26
          }
        ]
      },
      "90": {
        "accumObs": 161.3,
        "accumNorm": 207.7,
        "anomalyPct": -22.3,
        "percentile": 7.1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 374.6,
          "correlacionVentana": 0.92,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.1,
            "accumNorm": 24.67,
            "thresholdP10": 15.13,
            "thresholdP20": 21.39
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.5,
            "accumNorm": 25.8,
            "thresholdP10": 14.76,
            "thresholdP20": 21.41
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.5,
            "accumNorm": 26.17,
            "thresholdP10": 14.59,
            "thresholdP20": 21.15
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.9,
            "accumNorm": 28.8,
            "thresholdP10": 14.64,
            "thresholdP20": 21.66
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 0.9,
            "accumNorm": 29.6,
            "thresholdP10": 16.59,
            "thresholdP20": 23.68
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 1.7,
            "accumNorm": 31.49,
            "thresholdP10": 17.05,
            "thresholdP20": 24.54
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 2.3,
            "accumNorm": 31.49,
            "thresholdP10": 17.8,
            "thresholdP20": 25.26
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 3,
            "accumNorm": 32.38,
            "thresholdP10": 17.87,
            "thresholdP20": 25.27
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 3,
            "accumNorm": 34.2,
            "thresholdP10": 18.17,
            "thresholdP20": 25.29
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 5.3,
            "accumNorm": 34.76,
            "thresholdP10": 19.79,
            "thresholdP20": 25.58
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 5.3,
            "accumNorm": 36.82,
            "thresholdP10": 25.01,
            "thresholdP20": 28.09
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 10.9,
            "accumNorm": 37.95,
            "thresholdP10": 27.36,
            "thresholdP20": 31.11
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 10.9,
            "accumNorm": 38.63,
            "thresholdP10": 28.51,
            "thresholdP20": 30.72
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 11.4,
            "accumNorm": 40.98,
            "thresholdP10": 28.48,
            "thresholdP20": 31.48
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 12.4,
            "accumNorm": 41.85,
            "thresholdP10": 29.62,
            "thresholdP20": 31.48
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 14.2,
            "accumNorm": 43.14,
            "thresholdP10": 29.81,
            "thresholdP20": 32.84
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 14.2,
            "accumNorm": 44.69,
            "thresholdP10": 29.69,
            "thresholdP20": 32.94
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 14.2,
            "accumNorm": 46.3,
            "thresholdP10": 28.91,
            "thresholdP20": 33.56
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 17.4,
            "accumNorm": 47.85,
            "thresholdP10": 30.18,
            "thresholdP20": 33.55
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 17.4,
            "accumNorm": 48.03,
            "thresholdP10": 31.35,
            "thresholdP20": 34.44
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 24,
            "accumNorm": 48.69,
            "thresholdP10": 31.8,
            "thresholdP20": 36.37
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 24,
            "accumNorm": 50.32,
            "thresholdP10": 31.6,
            "thresholdP20": 37.07
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 24,
            "accumNorm": 53.35,
            "thresholdP10": 32.43,
            "thresholdP20": 42.83
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 28.7,
            "accumNorm": 56.19,
            "thresholdP10": 32.68,
            "thresholdP20": 45.89
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 28.7,
            "accumNorm": 56.73,
            "thresholdP10": 33.85,
            "thresholdP20": 45.64
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 28.9,
            "accumNorm": 58.84,
            "thresholdP10": 36.97,
            "thresholdP20": 45.78
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 28.9,
            "accumNorm": 59.97,
            "thresholdP10": 37.04,
            "thresholdP20": 46.46
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 28.9,
            "accumNorm": 60.67,
            "thresholdP10": 39.05,
            "thresholdP20": 46.21
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 28.9,
            "accumNorm": 61.53,
            "thresholdP10": 40.67,
            "thresholdP20": 47.15
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 28.9,
            "accumNorm": 62.56,
            "thresholdP10": 42.31,
            "thresholdP20": 47.24
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 28.9,
            "accumNorm": 63.33,
            "thresholdP10": 44.57,
            "thresholdP20": 51.08
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 34.6,
            "accumNorm": 65.05,
            "thresholdP10": 46.25,
            "thresholdP20": 51.92
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 35.9,
            "accumNorm": 66.21,
            "thresholdP10": 46.29,
            "thresholdP20": 53.26
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 35.9,
            "accumNorm": 67.97,
            "thresholdP10": 46.42,
            "thresholdP20": 55.51
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 36.4,
            "accumNorm": 69.78,
            "thresholdP10": 46.51,
            "thresholdP20": 58.17
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 44.3,
            "accumNorm": 71.03,
            "thresholdP10": 46.81,
            "thresholdP20": 60.36
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 51.9,
            "accumNorm": 71.96,
            "thresholdP10": 47.5,
            "thresholdP20": 63.32
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 51.9,
            "accumNorm": 74.39,
            "thresholdP10": 49.62,
            "thresholdP20": 63.89
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 53.2,
            "accumNorm": 78.36,
            "thresholdP10": 51.36,
            "thresholdP20": 63.72
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 54.6,
            "accumNorm": 83.08,
            "thresholdP10": 52.57,
            "thresholdP20": 64.37
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 56.5,
            "accumNorm": 85.8,
            "thresholdP10": 55.18,
            "thresholdP20": 65.59
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 57.2,
            "accumNorm": 85.95,
            "thresholdP10": 59.06,
            "thresholdP20": 67.73
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 57.2,
            "accumNorm": 87.17,
            "thresholdP10": 59.43,
            "thresholdP20": 68.85
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 57.2,
            "accumNorm": 89.06,
            "thresholdP10": 63.62,
            "thresholdP20": 70.43
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 59,
            "accumNorm": 90.87,
            "thresholdP10": 65.41,
            "thresholdP20": 70.99
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 63.9,
            "accumNorm": 94.41,
            "thresholdP10": 65.79,
            "thresholdP20": 75.13
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 63.9,
            "accumNorm": 94.8,
            "thresholdP10": 65.56,
            "thresholdP20": 76.55
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 64.3,
            "accumNorm": 98.28,
            "thresholdP10": 69.81,
            "thresholdP20": 76.9
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 64.3,
            "accumNorm": 101.38,
            "thresholdP10": 69.81,
            "thresholdP20": 77.36
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 64.3,
            "accumNorm": 104.73,
            "thresholdP10": 70.13,
            "thresholdP20": 82.06
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 68.8,
            "accumNorm": 107.93,
            "thresholdP10": 70.24,
            "thresholdP20": 82.59
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 69,
            "accumNorm": 111.31,
            "thresholdP10": 73.19,
            "thresholdP20": 83.42
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 69.6,
            "accumNorm": 115.96,
            "thresholdP10": 73.9,
            "thresholdP20": 85.93
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 76.2,
            "accumNorm": 117.03,
            "thresholdP10": 74.95,
            "thresholdP20": 86.29
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 77,
            "accumNorm": 117.87,
            "thresholdP10": 75.92,
            "thresholdP20": 88.95
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 80.9,
            "accumNorm": 118.77,
            "thresholdP10": 80.02,
            "thresholdP20": 91.29
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 82.2,
            "accumNorm": 121.3,
            "thresholdP10": 81.93,
            "thresholdP20": 95.24
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 86,
            "accumNorm": 122.59,
            "thresholdP10": 83.28,
            "thresholdP20": 100.01
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 86,
            "accumNorm": 124.35,
            "thresholdP10": 85.73,
            "thresholdP20": 101.76
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 87.5,
            "accumNorm": 125.44,
            "thresholdP10": 86.35,
            "thresholdP20": 106.36
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 87.9,
            "accumNorm": 128.71,
            "thresholdP10": 86.33,
            "thresholdP20": 107.35
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 92.7,
            "accumNorm": 131.59,
            "thresholdP10": 89.94,
            "thresholdP20": 108.38
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 93,
            "accumNorm": 139.04,
            "thresholdP10": 92.47,
            "thresholdP20": 106.39
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 93,
            "accumNorm": 140.79,
            "thresholdP10": 94.4,
            "thresholdP20": 107.41
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 100.2,
            "accumNorm": 142.76,
            "thresholdP10": 96.69,
            "thresholdP20": 107.41
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 100.2,
            "accumNorm": 144.19,
            "thresholdP10": 97.64,
            "thresholdP20": 109.55
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 102.3,
            "accumNorm": 147.58,
            "thresholdP10": 99.18,
            "thresholdP20": 111.24
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 104.3,
            "accumNorm": 151.44,
            "thresholdP10": 108.88,
            "thresholdP20": 115.65
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 105.3,
            "accumNorm": 154.19,
            "thresholdP10": 108.13,
            "thresholdP20": 116.59
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 109.5,
            "accumNorm": 157.58,
            "thresholdP10": 114.83,
            "thresholdP20": 121.56
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 116.6,
            "accumNorm": 161.77,
            "thresholdP10": 116.91,
            "thresholdP20": 122.56
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 116.6,
            "accumNorm": 161.99,
            "thresholdP10": 117.1,
            "thresholdP20": 125.2
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 118.9,
            "accumNorm": 169.69,
            "thresholdP10": 119.46,
            "thresholdP20": 128.38
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 126.9,
            "accumNorm": 171.79,
            "thresholdP10": 126.6,
            "thresholdP20": 138.83
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 133.9,
            "accumNorm": 174.95,
            "thresholdP10": 125.92,
            "thresholdP20": 141.25
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 133.9,
            "accumNorm": 175.5,
            "thresholdP10": 129.85,
            "thresholdP20": 142.35
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 133.9,
            "accumNorm": 176.35,
            "thresholdP10": 130.87,
            "thresholdP20": 144.28
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 134.8,
            "accumNorm": 177.47,
            "thresholdP10": 132.22,
            "thresholdP20": 144.59
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 140.2,
            "accumNorm": 178.14,
            "thresholdP10": 136.22,
            "thresholdP20": 144.57
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 146.1,
            "accumNorm": 179.62,
            "thresholdP10": 137.55,
            "thresholdP20": 148.04
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 148.2,
            "accumNorm": 183.22,
            "thresholdP10": 142.82,
            "thresholdP20": 150.61
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 148.2,
            "accumNorm": 185.76,
            "thresholdP10": 142.75,
            "thresholdP20": 157.38
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 148.2,
            "accumNorm": 184.9,
            "thresholdP10": 142.75,
            "thresholdP20": 163.63
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 148.2,
            "accumNorm": 185.95,
            "thresholdP10": 145.42,
            "thresholdP20": 164.05
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 158.5,
            "accumNorm": 186.49,
            "thresholdP10": 150.31,
            "thresholdP20": 168.24
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 158.5,
            "accumNorm": 192.37,
            "thresholdP10": 157.25,
            "thresholdP20": 167.47
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 159.9,
            "accumNorm": 196.31,
            "thresholdP10": 162.06,
            "thresholdP20": 167.75
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 159.9,
            "accumNorm": 198.17,
            "thresholdP10": 167.56,
            "thresholdP20": 171.44
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 159.9,
            "accumNorm": 201.53,
            "thresholdP10": 169.8,
            "thresholdP20": 177.39
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 161.3,
            "accumNorm": 207.66,
            "thresholdP10": 168.5,
            "thresholdP20": 177.78
          }
        ]
      }
    }
  },
  {
    "id": "sandia",
    "ubigeo": "210000",
    "departamento": "PUNO",
    "provincia": "SANDIA",
    "distrito": "SANDIA",
    "lat": -14.3333,
    "lon": -69.4333,
    "altitud": 2178,
    "svgX": 537,
    "svgY": 276.9,
    "celdaPisco": {
      "lat": -14.35,
      "lon": -69.45,
      "distKm": 2.59,
      "latIdx": 163,
      "lonIdx": 119
    },
    "windows": {
      "30": {
        "accumObs": 214.1,
        "accumNorm": 260.8,
        "anomalyPct": -17.9,
        "percentile": 27,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 151.7,
          "correlacionVentana": 0.784,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 5.4,
            "accumNorm": 82.64,
            "thresholdP10": 49.19,
            "thresholdP20": 57.52
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 12.9,
            "accumNorm": 91.08,
            "thresholdP10": 55.62,
            "thresholdP20": 56.52
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 21.4,
            "accumNorm": 97.53,
            "thresholdP10": 55.33,
            "thresholdP20": 63.5
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 30,
            "accumNorm": 101.7,
            "thresholdP10": 61.26,
            "thresholdP20": 66.89
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 33.4,
            "accumNorm": 107.09,
            "thresholdP10": 66.41,
            "thresholdP20": 70.83
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 36.6,
            "accumNorm": 108.58,
            "thresholdP10": 70.71,
            "thresholdP20": 76.58
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 39.9,
            "accumNorm": 111.91,
            "thresholdP10": 70.07,
            "thresholdP20": 78.81
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 46,
            "accumNorm": 117.48,
            "thresholdP10": 73.14,
            "thresholdP20": 81.8
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 47.7,
            "accumNorm": 118.54,
            "thresholdP10": 81.61,
            "thresholdP20": 85.51
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 53.4,
            "accumNorm": 121.12,
            "thresholdP10": 86.29,
            "thresholdP20": 90.05
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 61.7,
            "accumNorm": 137.33,
            "thresholdP10": 92.77,
            "thresholdP20": 96.49
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 69.8,
            "accumNorm": 142.94,
            "thresholdP10": 96.18,
            "thresholdP20": 100.7
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 72,
            "accumNorm": 139.78,
            "thresholdP10": 99.63,
            "thresholdP20": 111.04
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 77.8,
            "accumNorm": 141.06,
            "thresholdP10": 100.89,
            "thresholdP20": 113.1
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 96.9,
            "accumNorm": 145.47,
            "thresholdP10": 100.77,
            "thresholdP20": 114.1
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 109.4,
            "accumNorm": 157.92,
            "thresholdP10": 103.97,
            "thresholdP20": 118.07
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 111.7,
            "accumNorm": 166.86,
            "thresholdP10": 105.44,
            "thresholdP20": 125.64
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 115.7,
            "accumNorm": 173.87,
            "thresholdP10": 108.91,
            "thresholdP20": 129.8
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 119.4,
            "accumNorm": 179.06,
            "thresholdP10": 112.95,
            "thresholdP20": 129.59
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 135.1,
            "accumNorm": 180.42,
            "thresholdP10": 122.08,
            "thresholdP20": 137.66
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 165,
            "accumNorm": 185.92,
            "thresholdP10": 125.43,
            "thresholdP20": 142.08
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 172.2,
            "accumNorm": 197.83,
            "thresholdP10": 129.29,
            "thresholdP20": 146.06
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 183.3,
            "accumNorm": 209.33,
            "thresholdP10": 129.44,
            "thresholdP20": 150.61
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 191.4,
            "accumNorm": 224.26,
            "thresholdP10": 134.89,
            "thresholdP20": 155.36
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 200.1,
            "accumNorm": 231.94,
            "thresholdP10": 142.06,
            "thresholdP20": 162.08
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 205.3,
            "accumNorm": 243.43,
            "thresholdP10": 151.1,
            "thresholdP20": 164.33
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 210,
            "accumNorm": 246.3,
            "thresholdP10": 163.67,
            "thresholdP20": 173.48
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 210.2,
            "accumNorm": 251.66,
            "thresholdP10": 173.64,
            "thresholdP20": 182.5
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 211.4,
            "accumNorm": 255.32,
            "thresholdP10": 171.19,
            "thresholdP20": 191.01
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 214.1,
            "accumNorm": 260.77,
            "thresholdP10": 158.51,
            "thresholdP20": 194.15
          }
        ]
      },
      "60": {
        "accumObs": 294,
        "accumNorm": 337.6,
        "anomalyPct": -12.9,
        "percentile": 29.7,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 151.7,
          "correlacionVentana": 0.851,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.9,
            "accumNorm": 108.08,
            "thresholdP10": 78.39,
            "thresholdP20": 97.59
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 3.1,
            "accumNorm": 109.43,
            "thresholdP10": 81.96,
            "thresholdP20": 97.94
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 6.2,
            "accumNorm": 111.36,
            "thresholdP10": 85.38,
            "thresholdP20": 98.87
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 6.2,
            "accumNorm": 117.15,
            "thresholdP10": 87.12,
            "thresholdP20": 99.23
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 7.5,
            "accumNorm": 119.28,
            "thresholdP10": 91.94,
            "thresholdP20": 101.51
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 8.3,
            "accumNorm": 120.9,
            "thresholdP10": 95.17,
            "thresholdP20": 101.98
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 13.1,
            "accumNorm": 120.43,
            "thresholdP10": 96.78,
            "thresholdP20": 102.29
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 19.8,
            "accumNorm": 120.11,
            "thresholdP10": 94.63,
            "thresholdP20": 102.74
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 20.8,
            "accumNorm": 123.52,
            "thresholdP10": 94.52,
            "thresholdP20": 105.8
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 22.3,
            "accumNorm": 123.92,
            "thresholdP10": 97.12,
            "thresholdP20": 106.37
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 24,
            "accumNorm": 124.2,
            "thresholdP10": 97.75,
            "thresholdP20": 105.87
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 26.5,
            "accumNorm": 125.37,
            "thresholdP10": 98.26,
            "thresholdP20": 107.83
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 26.5,
            "accumNorm": 124.87,
            "thresholdP10": 99.29,
            "thresholdP20": 109.33
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 28,
            "accumNorm": 125.69,
            "thresholdP10": 104.31,
            "thresholdP20": 109.41
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 28.2,
            "accumNorm": 129.63,
            "thresholdP10": 104.14,
            "thresholdP20": 110.75
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 35.3,
            "accumNorm": 130.91,
            "thresholdP10": 105.66,
            "thresholdP20": 111.61
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 42.4,
            "accumNorm": 137.29,
            "thresholdP10": 107.58,
            "thresholdP20": 113.05
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 45.3,
            "accumNorm": 139.76,
            "thresholdP10": 109.85,
            "thresholdP20": 113.98
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 45.3,
            "accumNorm": 142.86,
            "thresholdP10": 109.73,
            "thresholdP20": 113.27
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 45.3,
            "accumNorm": 143.2,
            "thresholdP10": 111.62,
            "thresholdP20": 114.45
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 46.3,
            "accumNorm": 146.69,
            "thresholdP10": 109.29,
            "thresholdP20": 115.88
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 46.3,
            "accumNorm": 148.03,
            "thresholdP10": 106.83,
            "thresholdP20": 115.45
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 46.3,
            "accumNorm": 151.42,
            "thresholdP10": 108.26,
            "thresholdP20": 113.51
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 48.4,
            "accumNorm": 146.84,
            "thresholdP10": 109.99,
            "thresholdP20": 114.12
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 55.3,
            "accumNorm": 146.7,
            "thresholdP10": 108.72,
            "thresholdP20": 115.56
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 58.5,
            "accumNorm": 145.94,
            "thresholdP10": 108.57,
            "thresholdP20": 117.35
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 60.1,
            "accumNorm": 147.32,
            "thresholdP10": 108.33,
            "thresholdP20": 119.26
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 65.9,
            "accumNorm": 150.1,
            "thresholdP10": 107.81,
            "thresholdP20": 123.22
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 68.6,
            "accumNorm": 152.99,
            "thresholdP10": 108.11,
            "thresholdP20": 121.78
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 79.8,
            "accumNorm": 161.03,
            "thresholdP10": 109.44,
            "thresholdP20": 125.81
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 85.2,
            "accumNorm": 166.75,
            "thresholdP10": 110.94,
            "thresholdP20": 126.61
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 92.7,
            "accumNorm": 170.2,
            "thresholdP10": 114.29,
            "thresholdP20": 132.13
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 101.2,
            "accumNorm": 177.52,
            "thresholdP10": 118.27,
            "thresholdP20": 139.87
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 109.8,
            "accumNorm": 186.75,
            "thresholdP10": 127.77,
            "thresholdP20": 142.85
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 113.2,
            "accumNorm": 193.18,
            "thresholdP10": 132.07,
            "thresholdP20": 151.33
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 116.4,
            "accumNorm": 198.11,
            "thresholdP10": 138.49,
            "thresholdP20": 151.87
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 119.7,
            "accumNorm": 204.59,
            "thresholdP10": 139.38,
            "thresholdP20": 153.11
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 125.8,
            "accumNorm": 212.52,
            "thresholdP10": 148.98,
            "thresholdP20": 153.77
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 127.5,
            "accumNorm": 214.32,
            "thresholdP10": 151.2,
            "thresholdP20": 156.57
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 133.3,
            "accumNorm": 217.11,
            "thresholdP10": 155.08,
            "thresholdP20": 159.68
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 141.6,
            "accumNorm": 224.8,
            "thresholdP10": 155.99,
            "thresholdP20": 166.05
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 149.6,
            "accumNorm": 227.21,
            "thresholdP10": 157.03,
            "thresholdP20": 169.41
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 151.8,
            "accumNorm": 234.72,
            "thresholdP10": 159.03,
            "thresholdP20": 171.02
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 157.6,
            "accumNorm": 240.9,
            "thresholdP10": 170.45,
            "thresholdP20": 175.31
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 176.7,
            "accumNorm": 240.8,
            "thresholdP10": 172.51,
            "thresholdP20": 178.01
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 189.3,
            "accumNorm": 242,
            "thresholdP10": 172.58,
            "thresholdP20": 182.74
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 191.5,
            "accumNorm": 248.98,
            "thresholdP10": 171.2,
            "thresholdP20": 193.64
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 195.5,
            "accumNorm": 255.74,
            "thresholdP10": 171.86,
            "thresholdP20": 201.45
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 199.2,
            "accumNorm": 262.96,
            "thresholdP10": 176.78,
            "thresholdP20": 207.27
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 214.9,
            "accumNorm": 263.71,
            "thresholdP10": 183.98,
            "thresholdP20": 211.64
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 244.8,
            "accumNorm": 262.7,
            "thresholdP10": 199.06,
            "thresholdP20": 223.92
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 252,
            "accumNorm": 271.98,
            "thresholdP10": 209.66,
            "thresholdP20": 227.33
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 263.2,
            "accumNorm": 274.77,
            "thresholdP10": 217.08,
            "thresholdP20": 227.4
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 271.2,
            "accumNorm": 299.91,
            "thresholdP10": 222.18,
            "thresholdP20": 229.37
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 279.9,
            "accumNorm": 305.58,
            "thresholdP10": 219.59,
            "thresholdP20": 237.84
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 285.1,
            "accumNorm": 317.36,
            "thresholdP10": 224.01,
            "thresholdP20": 245.78
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 289.9,
            "accumNorm": 322.01,
            "thresholdP10": 225.39,
            "thresholdP20": 261.67
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 290.1,
            "accumNorm": 325.75,
            "thresholdP10": 228.82,
            "thresholdP20": 266.9
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 291.2,
            "accumNorm": 331.38,
            "thresholdP10": 232.72,
            "thresholdP20": 267.74
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 294,
            "accumNorm": 337.56,
            "thresholdP10": 241.25,
            "thresholdP20": 270.5
          }
        ]
      },
      "90": {
        "accumObs": 360.1,
        "accumNorm": 411.4,
        "anomalyPct": -12.5,
        "percentile": 33.3,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 151.7,
          "correlacionVentana": 0.876,
          "clasificacionDiscrepancia": "Alta"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.8,
            "accumNorm": 62.32,
            "thresholdP10": 38.73,
            "thresholdP20": 46.15
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.8,
            "accumNorm": 62.29,
            "thresholdP10": 40.37,
            "thresholdP20": 48.66
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.8,
            "accumNorm": 62.78,
            "thresholdP10": 44,
            "thresholdP20": 48.79
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 1,
            "accumNorm": 65.48,
            "thresholdP10": 44.14,
            "thresholdP20": 50.11
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 1.2,
            "accumNorm": 67.11,
            "thresholdP10": 47.45,
            "thresholdP20": 50.9
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 2.7,
            "accumNorm": 68.54,
            "thresholdP10": 47.27,
            "thresholdP20": 52.69
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 4.4,
            "accumNorm": 72.1,
            "thresholdP10": 48.19,
            "thresholdP20": 54.03
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 5.8,
            "accumNorm": 73.97,
            "thresholdP10": 51.59,
            "thresholdP20": 55.6
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 5.8,
            "accumNorm": 78.25,
            "thresholdP10": 53.59,
            "thresholdP20": 59.57
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 6.3,
            "accumNorm": 81.11,
            "thresholdP10": 55.32,
            "thresholdP20": 62.34
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 8.2,
            "accumNorm": 82.45,
            "thresholdP10": 57.31,
            "thresholdP20": 62.83
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 11.4,
            "accumNorm": 84.65,
            "thresholdP10": 57.93,
            "thresholdP20": 65.98
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 12.3,
            "accumNorm": 85.77,
            "thresholdP10": 61.03,
            "thresholdP20": 67.1
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 13.6,
            "accumNorm": 87.02,
            "thresholdP10": 61.89,
            "thresholdP20": 69.11
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 17.6,
            "accumNorm": 89.55,
            "thresholdP10": 62.85,
            "thresholdP20": 70.07
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 22.2,
            "accumNorm": 93.02,
            "thresholdP10": 65.9,
            "thresholdP20": 71.83
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 29.9,
            "accumNorm": 96.56,
            "thresholdP10": 69.25,
            "thresholdP20": 72.92
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 31.4,
            "accumNorm": 97.52,
            "thresholdP10": 69.39,
            "thresholdP20": 74.13
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 32.3,
            "accumNorm": 98.53,
            "thresholdP10": 71.02,
            "thresholdP20": 75.01
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 32.8,
            "accumNorm": 100.24,
            "thresholdP10": 72.67,
            "thresholdP20": 76.13
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 34.2,
            "accumNorm": 100.7,
            "thresholdP10": 74.68,
            "thresholdP20": 78.36
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 35.1,
            "accumNorm": 103.96,
            "thresholdP10": 75.17,
            "thresholdP20": 81.88
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 35.1,
            "accumNorm": 105.49,
            "thresholdP10": 76.61,
            "thresholdP20": 85.24
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 38.3,
            "accumNorm": 110.95,
            "thresholdP10": 79.16,
            "thresholdP20": 86.49
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 47.1,
            "accumNorm": 114.67,
            "thresholdP10": 84.71,
            "thresholdP20": 89.71
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 53.8,
            "accumNorm": 114.96,
            "thresholdP10": 87.11,
            "thresholdP20": 90.49
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 61.1,
            "accumNorm": 116.64,
            "thresholdP10": 88.63,
            "thresholdP20": 93.09
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 64.9,
            "accumNorm": 120.15,
            "thresholdP10": 88.97,
            "thresholdP20": 98.09
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 65.9,
            "accumNorm": 123.96,
            "thresholdP10": 88.33,
            "thresholdP20": 105.35
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 66.2,
            "accumNorm": 126.84,
            "thresholdP10": 88.14,
            "thresholdP20": 106.09
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 67,
            "accumNorm": 130.61,
            "thresholdP10": 89.71,
            "thresholdP20": 107.77
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 69.3,
            "accumNorm": 132.53,
            "thresholdP10": 89.98,
            "thresholdP20": 110.13
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 72.4,
            "accumNorm": 136.22,
            "thresholdP10": 92.28,
            "thresholdP20": 112.83
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 72.4,
            "accumNorm": 137.59,
            "thresholdP10": 94.48,
            "thresholdP20": 114.28
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 73.6,
            "accumNorm": 139.44,
            "thresholdP10": 99.32,
            "thresholdP20": 115.87
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 74.4,
            "accumNorm": 139.47,
            "thresholdP10": 103.73,
            "thresholdP20": 115.93
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 79.3,
            "accumNorm": 137.75,
            "thresholdP10": 109.09,
            "thresholdP20": 114.85
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 86,
            "accumNorm": 138.15,
            "thresholdP10": 110.08,
            "thresholdP20": 117.03
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 87,
            "accumNorm": 140.98,
            "thresholdP10": 115.33,
            "thresholdP20": 120.75
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 88.5,
            "accumNorm": 140.91,
            "thresholdP10": 116.42,
            "thresholdP20": 121.21
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 90.1,
            "accumNorm": 141.34,
            "thresholdP10": 116.53,
            "thresholdP20": 123.01
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 92.7,
            "accumNorm": 143.24,
            "thresholdP10": 117.13,
            "thresholdP20": 126.39
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 92.7,
            "accumNorm": 143.63,
            "thresholdP10": 119.18,
            "thresholdP20": 126.37
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 94.1,
            "accumNorm": 146.61,
            "thresholdP10": 124.01,
            "thresholdP20": 126.33
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 94.3,
            "accumNorm": 149.37,
            "thresholdP10": 124,
            "thresholdP20": 129.74
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 101.4,
            "accumNorm": 152.56,
            "thresholdP10": 125.98,
            "thresholdP20": 130.92
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 108.6,
            "accumNorm": 159.39,
            "thresholdP10": 126.83,
            "thresholdP20": 131.3
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 111.5,
            "accumNorm": 164.19,
            "thresholdP10": 127.39,
            "thresholdP20": 133.59
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 111.5,
            "accumNorm": 168.15,
            "thresholdP10": 128.01,
            "thresholdP20": 135.88
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 111.5,
            "accumNorm": 167.94,
            "thresholdP10": 129.22,
            "thresholdP20": 136.86
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 112.5,
            "accumNorm": 173.45,
            "thresholdP10": 129.24,
            "thresholdP20": 137.55
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 112.5,
            "accumNorm": 175.11,
            "thresholdP10": 129.8,
            "thresholdP20": 138.21
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 112.5,
            "accumNorm": 180.23,
            "thresholdP10": 128.99,
            "thresholdP20": 139.77
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 114.6,
            "accumNorm": 181.91,
            "thresholdP10": 128.91,
            "thresholdP20": 143.1
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 121.5,
            "accumNorm": 182.44,
            "thresholdP10": 131.2,
            "thresholdP20": 146.52
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 124.7,
            "accumNorm": 184.6,
            "thresholdP10": 134.98,
            "thresholdP20": 147.74
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 126.2,
            "accumNorm": 187.5,
            "thresholdP10": 136.82,
            "thresholdP20": 152.43
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 132.1,
            "accumNorm": 188.14,
            "thresholdP10": 138.06,
            "thresholdP20": 153.21
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 134.8,
            "accumNorm": 188.8,
            "thresholdP10": 138.14,
            "thresholdP20": 154.36
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 146,
            "accumNorm": 192.06,
            "thresholdP10": 144.46,
            "thresholdP20": 155.39
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 151.4,
            "accumNorm": 199.98,
            "thresholdP10": 150.24,
            "thresholdP20": 155.53
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 158.9,
            "accumNorm": 207.97,
            "thresholdP10": 155.46,
            "thresholdP20": 159.04
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 167.4,
            "accumNorm": 218.58,
            "thresholdP10": 163.17,
            "thresholdP20": 165.56
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 176,
            "accumNorm": 227.67,
            "thresholdP10": 165.33,
            "thresholdP20": 173.62
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 179.4,
            "accumNorm": 235.64,
            "thresholdP10": 167.44,
            "thresholdP20": 178.83
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 182.6,
            "accumNorm": 241.53,
            "thresholdP10": 170.96,
            "thresholdP20": 191.12
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 185.9,
            "accumNorm": 253.33,
            "thresholdP10": 171.03,
            "thresholdP20": 192.04
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 192,
            "accumNorm": 255.38,
            "thresholdP10": 177.05,
            "thresholdP20": 195.5
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 193.7,
            "accumNorm": 256.79,
            "thresholdP10": 182.09,
            "thresholdP20": 196.79
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 199.4,
            "accumNorm": 264.48,
            "thresholdP10": 190.05,
            "thresholdP20": 201.16
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 207.7,
            "accumNorm": 270.5,
            "thresholdP10": 199.57,
            "thresholdP20": 208.41
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 215.8,
            "accumNorm": 282.35,
            "thresholdP10": 203.59,
            "thresholdP20": 213.87
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 218,
            "accumNorm": 292.2,
            "thresholdP10": 205.65,
            "thresholdP20": 223.95
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 223.8,
            "accumNorm": 291.43,
            "thresholdP10": 209.61,
            "thresholdP20": 231.52
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 242.9,
            "accumNorm": 293.64,
            "thresholdP10": 211.64,
            "thresholdP20": 239.07
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 255.4,
            "accumNorm": 298.88,
            "thresholdP10": 215.29,
            "thresholdP20": 247.69
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 257.7,
            "accumNorm": 312.54,
            "thresholdP10": 217.2,
            "thresholdP20": 261.04
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 261.7,
            "accumNorm": 317.06,
            "thresholdP10": 221.17,
            "thresholdP20": 266.65
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 265.4,
            "accumNorm": 326,
            "thresholdP10": 227.54,
            "thresholdP20": 270.42
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 281.1,
            "accumNorm": 340.06,
            "thresholdP10": 237.22,
            "thresholdP20": 277.21
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 311,
            "accumNorm": 343.27,
            "thresholdP10": 244.36,
            "thresholdP20": 285.03
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 318.2,
            "accumNorm": 357.05,
            "thresholdP10": 251.44,
            "thresholdP20": 292.67
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 329.4,
            "accumNorm": 371.56,
            "thresholdP10": 263.72,
            "thresholdP20": 294.6
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 337.4,
            "accumNorm": 377.01,
            "thresholdP10": 270.03,
            "thresholdP20": 296.02
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 346.1,
            "accumNorm": 380.51,
            "thresholdP10": 279.92,
            "thresholdP20": 302.19
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 351.3,
            "accumNorm": 384.29,
            "thresholdP10": 290.43,
            "thresholdP20": 311.68
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 356,
            "accumNorm": 387.05,
            "thresholdP10": 296.51,
            "thresholdP20": 319.14
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 356.2,
            "accumNorm": 396.25,
            "thresholdP10": 307.82,
            "thresholdP20": 322.65
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 357.4,
            "accumNorm": 405.05,
            "thresholdP10": 318.45,
            "thresholdP20": 327.56
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 360.1,
            "accumNorm": 411.43,
            "thresholdP10": 322.99,
            "thresholdP20": 341.97
          }
        ]
      }
    }
  },
  {
    "id": "sicuani",
    "ubigeo": "210000",
    "departamento": "CUSCO",
    "provincia": "CANCHIS",
    "distrito": "SICUANI",
    "lat": -14.2833,
    "lon": -71.2333,
    "altitud": 3550,
    "svgX": 338.4,
    "svgY": 272.8,
    "celdaPisco": {
      "lat": -14.25,
      "lon": -71.25,
      "distKm": 4.12,
      "latIdx": 162,
      "lonIdx": 101
    },
    "windows": {
      "30": {
        "accumObs": 99.5,
        "accumNorm": 118.3,
        "anomalyPct": -15.9,
        "percentile": 30,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 89.6,
          "correlacionVentana": 0.921,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 2.1,
            "accumNorm": 72.47,
            "thresholdP10": 29.14,
            "thresholdP20": 45.67
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 33.2,
            "accumNorm": 76.18,
            "thresholdP10": 28.46,
            "thresholdP20": 45.58
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 34.1,
            "accumNorm": 78.12,
            "thresholdP10": 29.17,
            "thresholdP20": 48.25
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 34.1,
            "accumNorm": 76.02,
            "thresholdP10": 29.86,
            "thresholdP20": 46.85
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 34.1,
            "accumNorm": 78.09,
            "thresholdP10": 30.54,
            "thresholdP20": 53.1
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 34.1,
            "accumNorm": 76.47,
            "thresholdP10": 30.76,
            "thresholdP20": 53.57
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 34.1,
            "accumNorm": 74.06,
            "thresholdP10": 32.82,
            "thresholdP20": 54.21
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 34.1,
            "accumNorm": 77.81,
            "thresholdP10": 36.17,
            "thresholdP20": 52.16
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 34.1,
            "accumNorm": 79.39,
            "thresholdP10": 42.08,
            "thresholdP20": 54.53
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 37.7,
            "accumNorm": 82.3,
            "thresholdP10": 44.15,
            "thresholdP20": 54.66
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 37.7,
            "accumNorm": 79.62,
            "thresholdP10": 50.22,
            "thresholdP20": 60.72
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 37.7,
            "accumNorm": 84.34,
            "thresholdP10": 54.97,
            "thresholdP20": 58.34
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 37.7,
            "accumNorm": 83.82,
            "thresholdP10": 53.01,
            "thresholdP20": 57.16
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 37.7,
            "accumNorm": 84.86,
            "thresholdP10": 53.05,
            "thresholdP20": 61
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 45.6,
            "accumNorm": 85.33,
            "thresholdP10": 54.77,
            "thresholdP20": 61.68
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 53.4,
            "accumNorm": 89.29,
            "thresholdP10": 51.98,
            "thresholdP20": 62.86
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 58.2,
            "accumNorm": 89.23,
            "thresholdP10": 49.66,
            "thresholdP20": 63.81
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 58.2,
            "accumNorm": 86.7,
            "thresholdP10": 53.83,
            "thresholdP20": 63.31
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 59.6,
            "accumNorm": 86.18,
            "thresholdP10": 54.28,
            "thresholdP20": 65.16
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 59.6,
            "accumNorm": 87.63,
            "thresholdP10": 53.77,
            "thresholdP20": 66.21
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 59.6,
            "accumNorm": 86.78,
            "thresholdP10": 52.07,
            "thresholdP20": 70.19
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 61.1,
            "accumNorm": 89.04,
            "thresholdP10": 58.39,
            "thresholdP20": 71.73
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 61.1,
            "accumNorm": 97.7,
            "thresholdP10": 60.27,
            "thresholdP20": 75.11
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 73.2,
            "accumNorm": 101.73,
            "thresholdP10": 67.68,
            "thresholdP20": 76.61
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 88,
            "accumNorm": 107.14,
            "thresholdP10": 64.27,
            "thresholdP20": 76.6
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 96.6,
            "accumNorm": 112.09,
            "thresholdP10": 62.62,
            "thresholdP20": 76.68
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 98.4,
            "accumNorm": 113.78,
            "thresholdP10": 67.23,
            "thresholdP20": 85.03
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 98.4,
            "accumNorm": 119.25,
            "thresholdP10": 66.92,
            "thresholdP20": 87.58
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 99.5,
            "accumNorm": 119.43,
            "thresholdP10": 67.19,
            "thresholdP20": 85.01
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 99.5,
            "accumNorm": 118.3,
            "thresholdP10": 68.76,
            "thresholdP20": 85.25
          }
        ]
      },
      "60": {
        "accumObs": 155.7,
        "accumNorm": 187.5,
        "anomalyPct": -17,
        "percentile": 24.6,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 89.6,
          "correlacionVentana": 0.953,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0,
            "accumNorm": 71.97,
            "thresholdP10": 51.15,
            "thresholdP20": 58.94
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0,
            "accumNorm": 72.45,
            "thresholdP10": 51.56,
            "thresholdP20": 58.76
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0,
            "accumNorm": 79.4,
            "thresholdP10": 55.23,
            "thresholdP20": 58.69
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 0,
            "accumNorm": 81.61,
            "thresholdP10": 57.71,
            "thresholdP20": 61.36
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 0,
            "accumNorm": 84.13,
            "thresholdP10": 57.99,
            "thresholdP20": 64.52
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 0.3,
            "accumNorm": 85.97,
            "thresholdP10": 58.27,
            "thresholdP20": 66.72
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 11.2,
            "accumNorm": 84.1,
            "thresholdP10": 58.67,
            "thresholdP20": 68.03
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 18.4,
            "accumNorm": 85.02,
            "thresholdP10": 58.14,
            "thresholdP20": 68.03
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 20.2,
            "accumNorm": 87.88,
            "thresholdP10": 57.96,
            "thresholdP20": 69.69
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 20.2,
            "accumNorm": 91.24,
            "thresholdP10": 59.5,
            "thresholdP20": 70.31
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 23.5,
            "accumNorm": 95.1,
            "thresholdP10": 63.31,
            "thresholdP20": 70.53
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 23.5,
            "accumNorm": 94.6,
            "thresholdP10": 60.49,
            "thresholdP20": 70.43
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 23.5,
            "accumNorm": 96.73,
            "thresholdP10": 62.22,
            "thresholdP20": 73.06
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 23.5,
            "accumNorm": 98.88,
            "thresholdP10": 66.61,
            "thresholdP20": 73.56
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 23.5,
            "accumNorm": 103.35,
            "thresholdP10": 72.66,
            "thresholdP20": 88.57
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 23.5,
            "accumNorm": 104.59,
            "thresholdP10": 72.28,
            "thresholdP20": 86.36
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 23.5,
            "accumNorm": 108.26,
            "thresholdP10": 65.66,
            "thresholdP20": 86.93
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 23.5,
            "accumNorm": 112.43,
            "thresholdP10": 67.69,
            "thresholdP20": 89.04
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 23.5,
            "accumNorm": 113.59,
            "thresholdP10": 68.65,
            "thresholdP20": 89.59
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 23.5,
            "accumNorm": 117.07,
            "thresholdP10": 74.43,
            "thresholdP20": 94.52
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 23.5,
            "accumNorm": 117.95,
            "thresholdP10": 78.81,
            "thresholdP20": 96.82
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 32.6,
            "accumNorm": 117.01,
            "thresholdP10": 78.43,
            "thresholdP20": 98.1
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 40.4,
            "accumNorm": 120.55,
            "thresholdP10": 78.87,
            "thresholdP20": 96.03
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 42.2,
            "accumNorm": 119.92,
            "thresholdP10": 79.13,
            "thresholdP20": 94.36
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 42.2,
            "accumNorm": 126.95,
            "thresholdP10": 67.38,
            "thresholdP20": 93.62
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 42.5,
            "accumNorm": 123.67,
            "thresholdP10": 68.68,
            "thresholdP20": 95.97
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 42.5,
            "accumNorm": 122.57,
            "thresholdP10": 70.44,
            "thresholdP20": 96.76
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 42.6,
            "accumNorm": 124.96,
            "thresholdP10": 70.33,
            "thresholdP20": 99.38
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 42.6,
            "accumNorm": 123.09,
            "thresholdP10": 70.75,
            "thresholdP20": 102.93
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 56.1,
            "accumNorm": 126.25,
            "thresholdP10": 80.34,
            "thresholdP20": 107.46
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 58.2,
            "accumNorm": 126.79,
            "thresholdP10": 82.03,
            "thresholdP20": 109.37
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 89.3,
            "accumNorm": 127.3,
            "thresholdP10": 84.43,
            "thresholdP20": 106.29
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 90.2,
            "accumNorm": 130.69,
            "thresholdP10": 84.44,
            "thresholdP20": 110.33
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 90.2,
            "accumNorm": 130.51,
            "thresholdP10": 84.98,
            "thresholdP20": 108.75
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 90.2,
            "accumNorm": 131.93,
            "thresholdP10": 85.17,
            "thresholdP20": 107.86
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 90.2,
            "accumNorm": 135.66,
            "thresholdP10": 82.94,
            "thresholdP20": 101.5
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 90.2,
            "accumNorm": 140.68,
            "thresholdP10": 84.23,
            "thresholdP20": 102.27
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 90.3,
            "accumNorm": 142.36,
            "thresholdP10": 83.88,
            "thresholdP20": 97.81
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 90.3,
            "accumNorm": 143.66,
            "thresholdP10": 84.27,
            "thresholdP20": 96.95
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 93.8,
            "accumNorm": 148.62,
            "thresholdP10": 84.8,
            "thresholdP20": 106.07
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 93.8,
            "accumNorm": 150.06,
            "thresholdP10": 91.45,
            "thresholdP20": 108.94
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 93.8,
            "accumNorm": 150.68,
            "thresholdP10": 93.11,
            "thresholdP20": 103.47
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 93.8,
            "accumNorm": 150.35,
            "thresholdP10": 93.64,
            "thresholdP20": 102.37
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 93.8,
            "accumNorm": 156.86,
            "thresholdP10": 95.84,
            "thresholdP20": 110.75
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 101.7,
            "accumNorm": 160.88,
            "thresholdP10": 95.57,
            "thresholdP20": 117.45
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 109.5,
            "accumNorm": 161.66,
            "thresholdP10": 96.73,
            "thresholdP20": 117.55
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 114.3,
            "accumNorm": 155.52,
            "thresholdP10": 94.88,
            "thresholdP20": 121.98
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 114.3,
            "accumNorm": 153.52,
            "thresholdP10": 92.76,
            "thresholdP20": 125.67
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 115.7,
            "accumNorm": 151.99,
            "thresholdP10": 96.4,
            "thresholdP20": 125.74
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 115.7,
            "accumNorm": 156.55,
            "thresholdP10": 99.1,
            "thresholdP20": 128.13
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 115.7,
            "accumNorm": 161.26,
            "thresholdP10": 110.31,
            "thresholdP20": 127.5
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 117.2,
            "accumNorm": 162.36,
            "thresholdP10": 107.4,
            "thresholdP20": 131.09
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 117.2,
            "accumNorm": 166.79,
            "thresholdP10": 109.15,
            "thresholdP20": 137.15
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 129.3,
            "accumNorm": 175.75,
            "thresholdP10": 129.09,
            "thresholdP20": 142.56
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 144.1,
            "accumNorm": 178.36,
            "thresholdP10": 133.29,
            "thresholdP20": 141.05
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 152.7,
            "accumNorm": 182.86,
            "thresholdP10": 133.71,
            "thresholdP20": 150.06
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 154.5,
            "accumNorm": 186.11,
            "thresholdP10": 135.8,
            "thresholdP20": 151.06
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 154.5,
            "accumNorm": 188.7,
            "thresholdP10": 137,
            "thresholdP20": 152.18
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 155.7,
            "accumNorm": 189.52,
            "thresholdP10": 137.4,
            "thresholdP20": 153.27
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 155.7,
            "accumNorm": 187.53,
            "thresholdP10": 138.44,
            "thresholdP20": 153.83
          }
        ]
      },
      "90": {
        "accumObs": 238.1,
        "accumNorm": 241.1,
        "anomalyPct": -1.3,
        "percentile": 40.9,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 89.6,
          "correlacionVentana": 0.963,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.4,
            "accumNorm": 23.69,
            "thresholdP10": 9.11,
            "thresholdP20": 11.53
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.4,
            "accumNorm": 26.78,
            "thresholdP10": 9.66,
            "thresholdP20": 14.91
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.4,
            "accumNorm": 26.8,
            "thresholdP10": 11,
            "thresholdP20": 15.54
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.4,
            "accumNorm": 28.71,
            "thresholdP10": 11.09,
            "thresholdP20": 15.54
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 2.4,
            "accumNorm": 28.71,
            "thresholdP10": 14.01,
            "thresholdP20": 15.92
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 6,
            "accumNorm": 30.51,
            "thresholdP10": 15.38,
            "thresholdP20": 19.27
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 8.2,
            "accumNorm": 31.21,
            "thresholdP10": 15.38,
            "thresholdP20": 19.35
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 8.4,
            "accumNorm": 31.15,
            "thresholdP10": 16.46,
            "thresholdP20": 19.35
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 8.4,
            "accumNorm": 32.56,
            "thresholdP10": 16.55,
            "thresholdP20": 19.57
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 8.4,
            "accumNorm": 32.97,
            "thresholdP10": 18.53,
            "thresholdP20": 21.31
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 11.3,
            "accumNorm": 35.05,
            "thresholdP10": 18.53,
            "thresholdP20": 21.31
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 11.3,
            "accumNorm": 37.91,
            "thresholdP10": 19.28,
            "thresholdP20": 23.03
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 15.4,
            "accumNorm": 38.13,
            "thresholdP10": 19.28,
            "thresholdP20": 23.04
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 15.4,
            "accumNorm": 40.6,
            "thresholdP10": 19.28,
            "thresholdP20": 26.88
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 37.9,
            "accumNorm": 46.25,
            "thresholdP10": 20.6,
            "thresholdP20": 26.9
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 42.6,
            "accumNorm": 48.81,
            "thresholdP10": 22.61,
            "thresholdP20": 28.94
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 50.7,
            "accumNorm": 50.32,
            "thresholdP10": 23.86,
            "thresholdP20": 32.14
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 50.7,
            "accumNorm": 52.01,
            "thresholdP10": 28.57,
            "thresholdP20": 34.63
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 50.7,
            "accumNorm": 57.25,
            "thresholdP10": 32.72,
            "thresholdP20": 37.56
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 50.7,
            "accumNorm": 57.54,
            "thresholdP10": 35.98,
            "thresholdP20": 37.83
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 55.3,
            "accumNorm": 63.17,
            "thresholdP10": 36.43,
            "thresholdP20": 39.29
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 57.7,
            "accumNorm": 64.21,
            "thresholdP10": 36.67,
            "thresholdP20": 39.29
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 64.7,
            "accumNorm": 64.23,
            "thresholdP10": 39.29,
            "thresholdP20": 45.02
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 65.7,
            "accumNorm": 66.18,
            "thresholdP10": 40.13,
            "thresholdP20": 45.49
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 66,
            "accumNorm": 68.07,
            "thresholdP10": 40.16,
            "thresholdP20": 47.46
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 66,
            "accumNorm": 71.79,
            "thresholdP10": 43.92,
            "thresholdP20": 50.21
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 71.1,
            "accumNorm": 73.24,
            "thresholdP10": 43.92,
            "thresholdP20": 52.26
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 82.4,
            "accumNorm": 74.11,
            "thresholdP10": 45.93,
            "thresholdP20": 58.32
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 82.4,
            "accumNorm": 75.24,
            "thresholdP10": 51.4,
            "thresholdP20": 59.73
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 82.4,
            "accumNorm": 75.52,
            "thresholdP10": 51.74,
            "thresholdP20": 60
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 82.4,
            "accumNorm": 81.88,
            "thresholdP10": 51.74,
            "thresholdP20": 61.62
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 82.4,
            "accumNorm": 84.26,
            "thresholdP10": 51.99,
            "thresholdP20": 64.04
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 82.4,
            "accumNorm": 87.47,
            "thresholdP10": 58.07,
            "thresholdP20": 65.74
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 82.4,
            "accumNorm": 90.17,
            "thresholdP10": 58.07,
            "thresholdP20": 69.5
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 82.4,
            "accumNorm": 90.19,
            "thresholdP10": 58.6,
            "thresholdP20": 69.64
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 82.7,
            "accumNorm": 91.67,
            "thresholdP10": 58.66,
            "thresholdP20": 71.95
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 93.6,
            "accumNorm": 91.67,
            "thresholdP10": 59.05,
            "thresholdP20": 73.35
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 100.8,
            "accumNorm": 91.67,
            "thresholdP10": 59.77,
            "thresholdP20": 75.18
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 102.6,
            "accumNorm": 95.65,
            "thresholdP10": 61.23,
            "thresholdP20": 75.54
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 102.6,
            "accumNorm": 96.9,
            "thresholdP10": 61.58,
            "thresholdP20": 80.71
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 105.9,
            "accumNorm": 102.73,
            "thresholdP10": 64.22,
            "thresholdP20": 80.79
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 105.9,
            "accumNorm": 104.06,
            "thresholdP10": 64.21,
            "thresholdP20": 80.84
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 105.9,
            "accumNorm": 108.32,
            "thresholdP10": 66.85,
            "thresholdP20": 82.21
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 105.9,
            "accumNorm": 111,
            "thresholdP10": 73.52,
            "thresholdP20": 85.03
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 105.9,
            "accumNorm": 111.87,
            "thresholdP10": 83.63,
            "thresholdP20": 94.67
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 105.9,
            "accumNorm": 114.36,
            "thresholdP10": 83.75,
            "thresholdP20": 94.69
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 105.9,
            "accumNorm": 118.46,
            "thresholdP10": 85.65,
            "thresholdP20": 97.35
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 105.9,
            "accumNorm": 120.44,
            "thresholdP10": 85.65,
            "thresholdP20": 97.82
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 105.9,
            "accumNorm": 121.69,
            "thresholdP10": 92.03,
            "thresholdP20": 101.98
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 105.9,
            "accumNorm": 124.51,
            "thresholdP10": 92.97,
            "thresholdP20": 108.3
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 105.9,
            "accumNorm": 126.85,
            "thresholdP10": 100.27,
            "thresholdP20": 112.22
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 115,
            "accumNorm": 129.06,
            "thresholdP10": 101.25,
            "thresholdP20": 112.38
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 122.8,
            "accumNorm": 130.09,
            "thresholdP10": 101.99,
            "thresholdP20": 113.24
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 124.6,
            "accumNorm": 130.42,
            "thresholdP10": 102.27,
            "thresholdP20": 113.19
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 124.6,
            "accumNorm": 134.82,
            "thresholdP10": 102.01,
            "thresholdP20": 113.23
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 125,
            "accumNorm": 133.05,
            "thresholdP10": 104.07,
            "thresholdP20": 113.8
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 125,
            "accumNorm": 134.66,
            "thresholdP10": 106.63,
            "thresholdP20": 115.05
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 125,
            "accumNorm": 137.03,
            "thresholdP10": 109.59,
            "thresholdP20": 115.88
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 125,
            "accumNorm": 139.25,
            "thresholdP10": 109.98,
            "thresholdP20": 117.17
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 138.5,
            "accumNorm": 147.4,
            "thresholdP10": 110.02,
            "thresholdP20": 118.51
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 140.6,
            "accumNorm": 148.88,
            "thresholdP10": 110.22,
            "thresholdP20": 120.1
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 171.8,
            "accumNorm": 150.56,
            "thresholdP10": 110.47,
            "thresholdP20": 128.36
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 172.6,
            "accumNorm": 152.52,
            "thresholdP10": 110.48,
            "thresholdP20": 133.87
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 172.6,
            "accumNorm": 153.89,
            "thresholdP10": 107.1,
            "thresholdP20": 134.22
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 172.6,
            "accumNorm": 157.92,
            "thresholdP10": 107.59,
            "thresholdP20": 134.85
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 172.6,
            "accumNorm": 159.67,
            "thresholdP10": 107.54,
            "thresholdP20": 135.9
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 172.6,
            "accumNorm": 164.5,
            "thresholdP10": 107.02,
            "thresholdP20": 139.67
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 172.7,
            "accumNorm": 164.49,
            "thresholdP10": 111.35,
            "thresholdP20": 141.8
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 172.7,
            "accumNorm": 166.39,
            "thresholdP10": 118.04,
            "thresholdP20": 144.09
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 176.2,
            "accumNorm": 171.82,
            "thresholdP10": 118.59,
            "thresholdP20": 149.26
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 176.2,
            "accumNorm": 174.48,
            "thresholdP10": 117.38,
            "thresholdP20": 152.24
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 176.2,
            "accumNorm": 180.41,
            "thresholdP10": 121.98,
            "thresholdP20": 153.19
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 176.2,
            "accumNorm": 181.17,
            "thresholdP10": 120.47,
            "thresholdP20": 158.52
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 176.2,
            "accumNorm": 182.47,
            "thresholdP10": 136.93,
            "thresholdP20": 164.3
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 184.2,
            "accumNorm": 183.29,
            "thresholdP10": 141.27,
            "thresholdP20": 170.85
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 192,
            "accumNorm": 183.04,
            "thresholdP10": 141.28,
            "thresholdP20": 172.35
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 196.7,
            "accumNorm": 192.25,
            "thresholdP10": 141.48,
            "thresholdP20": 176.72
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 196.7,
            "accumNorm": 194.7,
            "thresholdP10": 146.82,
            "thresholdP20": 178.38
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 198.1,
            "accumNorm": 195.58,
            "thresholdP10": 154.43,
            "thresholdP20": 178.93
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 198.1,
            "accumNorm": 196.18,
            "thresholdP10": 157.45,
            "thresholdP20": 181.17
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 198.1,
            "accumNorm": 203.34,
            "thresholdP10": 172.21,
            "thresholdP20": 185.06
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 199.6,
            "accumNorm": 208.05,
            "thresholdP10": 179.75,
            "thresholdP20": 187.8
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 199.6,
            "accumNorm": 214.29,
            "thresholdP10": 181.61,
            "thresholdP20": 191.17
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 211.7,
            "accumNorm": 220.73,
            "thresholdP10": 184.69,
            "thresholdP20": 191.45
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 226.6,
            "accumNorm": 224.79,
            "thresholdP10": 176.87,
            "thresholdP20": 191.54
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 235.1,
            "accumNorm": 233.52,
            "thresholdP10": 187.15,
            "thresholdP20": 197.54
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 236.9,
            "accumNorm": 238,
            "thresholdP10": 191,
            "thresholdP20": 198.59
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 237,
            "accumNorm": 240.82,
            "thresholdP10": 195.38,
            "thresholdP20": 201.4
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 238.1,
            "accumNorm": 240.64,
            "thresholdP10": 190.85,
            "thresholdP20": 201.48
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 238.1,
            "accumNorm": 241.11,
            "thresholdP10": 189.9,
            "thresholdP20": 202.96
          }
        ]
      }
    }
  },
  {
    "id": "santo_tomas",
    "ubigeo": "210000",
    "departamento": "CUSCO",
    "provincia": "CHUMBIVILCAS",
    "distrito": "SANTO TOMAS",
    "lat": -14.4458,
    "lon": -71.9833,
    "altitud": 3660,
    "svgX": 255.6,
    "svgY": 286.3,
    "celdaPisco": {
      "lat": -14.45,
      "lon": -71.95,
      "distKm": 3.62,
      "latIdx": 164,
      "lonIdx": 94
    },
    "windows": {
      "30": {
        "accumObs": 69.3,
        "accumNorm": 133.7,
        "anomalyPct": -48.2,
        "percentile": 2.3,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 41.3,
          "correlacionVentana": 0.938,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 3,
            "accumNorm": 63.52,
            "thresholdP10": 30.54,
            "thresholdP20": 39.61
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 10.2,
            "accumNorm": 66.8,
            "thresholdP10": 31.96,
            "thresholdP20": 38
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 14.6,
            "accumNorm": 65.93,
            "thresholdP10": 32.18,
            "thresholdP20": 42.52
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 14.6,
            "accumNorm": 67.99,
            "thresholdP10": 33.42,
            "thresholdP20": 47.18
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 15,
            "accumNorm": 66.49,
            "thresholdP10": 38.67,
            "thresholdP20": 47.97
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 15.2,
            "accumNorm": 63,
            "thresholdP10": 40,
            "thresholdP20": 46.76
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 15.6,
            "accumNorm": 63.57,
            "thresholdP10": 45.54,
            "thresholdP20": 49.08
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 18.6,
            "accumNorm": 65.28,
            "thresholdP10": 46.01,
            "thresholdP20": 51.71
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 22.5,
            "accumNorm": 68.79,
            "thresholdP10": 44.94,
            "thresholdP20": 49.46
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 27.7,
            "accumNorm": 70.68,
            "thresholdP10": 44.23,
            "thresholdP20": 50.28
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 28.3,
            "accumNorm": 71.02,
            "thresholdP10": 43.42,
            "thresholdP20": 51.74
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 28.3,
            "accumNorm": 72.64,
            "thresholdP10": 40.89,
            "thresholdP20": 51.34
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 28.3,
            "accumNorm": 69.48,
            "thresholdP10": 44.33,
            "thresholdP20": 55.4
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 28.4,
            "accumNorm": 73.11,
            "thresholdP10": 45.7,
            "thresholdP20": 55.13
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 35.7,
            "accumNorm": 79.45,
            "thresholdP10": 47.34,
            "thresholdP20": 55.24
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 44.3,
            "accumNorm": 80.31,
            "thresholdP10": 47.9,
            "thresholdP20": 53.13
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 50.1,
            "accumNorm": 88.75,
            "thresholdP10": 50.23,
            "thresholdP20": 58.62
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 61.2,
            "accumNorm": 94.45,
            "thresholdP10": 51.27,
            "thresholdP20": 64.01
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 61.8,
            "accumNorm": 98.68,
            "thresholdP10": 53.04,
            "thresholdP20": 71.36
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 61.9,
            "accumNorm": 102.67,
            "thresholdP10": 67.56,
            "thresholdP20": 74.14
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 61.9,
            "accumNorm": 107.91,
            "thresholdP10": 70.09,
            "thresholdP20": 81.05
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 61.9,
            "accumNorm": 111.57,
            "thresholdP10": 72.21,
            "thresholdP20": 85.07
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 61.9,
            "accumNorm": 113.81,
            "thresholdP10": 73.14,
            "thresholdP20": 93.53
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 61.9,
            "accumNorm": 116.83,
            "thresholdP10": 73.26,
            "thresholdP20": 100.83
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 65.7,
            "accumNorm": 121.16,
            "thresholdP10": 73.77,
            "thresholdP20": 104.69
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 66.7,
            "accumNorm": 126.76,
            "thresholdP10": 72.89,
            "thresholdP20": 106.83
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 67,
            "accumNorm": 132.06,
            "thresholdP10": 74.53,
            "thresholdP20": 110.8
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 67,
            "accumNorm": 133.08,
            "thresholdP10": 76.38,
            "thresholdP20": 110.75
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 67.7,
            "accumNorm": 131.19,
            "thresholdP10": 77.67,
            "thresholdP20": 109.72
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 69.3,
            "accumNorm": 133.66,
            "thresholdP10": 79.36,
            "thresholdP20": 112.43
          }
        ]
      },
      "60": {
        "accumObs": 105.4,
        "accumNorm": 202.1,
        "anomalyPct": -47.8,
        "percentile": 2.1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 41.3,
          "correlacionVentana": 0.958,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.5,
            "accumNorm": 77.62,
            "thresholdP10": 42.05,
            "thresholdP20": 52.28
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0.8,
            "accumNorm": 80.33,
            "thresholdP10": 41.77,
            "thresholdP20": 52.28
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0.8,
            "accumNorm": 80.31,
            "thresholdP10": 41.58,
            "thresholdP20": 51.43
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 1.3,
            "accumNorm": 80.51,
            "thresholdP10": 42.28,
            "thresholdP20": 50.83
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 1.3,
            "accumNorm": 79.93,
            "thresholdP10": 44.14,
            "thresholdP20": 52.66
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 4.3,
            "accumNorm": 79.85,
            "thresholdP10": 48.81,
            "thresholdP20": 58.68
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 7.6,
            "accumNorm": 79.37,
            "thresholdP10": 54.36,
            "thresholdP20": 61.82
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 9.1,
            "accumNorm": 81.29,
            "thresholdP10": 58.79,
            "thresholdP20": 64.5
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 10.7,
            "accumNorm": 84.84,
            "thresholdP10": 59.1,
            "thresholdP20": 66.72
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 10.9,
            "accumNorm": 88.56,
            "thresholdP10": 59.75,
            "thresholdP20": 67.19
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 11.8,
            "accumNorm": 88.23,
            "thresholdP10": 60.12,
            "thresholdP20": 67.59
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 12.6,
            "accumNorm": 88.37,
            "thresholdP10": 60.05,
            "thresholdP20": 70.91
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 12.6,
            "accumNorm": 92.86,
            "thresholdP10": 58.72,
            "thresholdP20": 74.31
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 12.6,
            "accumNorm": 94.24,
            "thresholdP10": 59.5,
            "thresholdP20": 76.47
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 15.4,
            "accumNorm": 94.57,
            "thresholdP10": 59.8,
            "thresholdP20": 76.49
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 17.6,
            "accumNorm": 95.84,
            "thresholdP10": 64.65,
            "thresholdP20": 76.58
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 18.6,
            "accumNorm": 95.83,
            "thresholdP10": 64.53,
            "thresholdP20": 76.32
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 18.7,
            "accumNorm": 96.76,
            "thresholdP10": 64.5,
            "thresholdP20": 76.88
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 18.7,
            "accumNorm": 97.08,
            "thresholdP10": 70.01,
            "thresholdP20": 78.77
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 18.7,
            "accumNorm": 98.26,
            "thresholdP10": 76.97,
            "thresholdP20": 81.42
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 19.6,
            "accumNorm": 99.47,
            "thresholdP10": 73.31,
            "thresholdP20": 84.21
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 21.2,
            "accumNorm": 99.5,
            "thresholdP10": 68.82,
            "thresholdP20": 85.11
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 23.8,
            "accumNorm": 99.6,
            "thresholdP10": 71.73,
            "thresholdP20": 88.84
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 26,
            "accumNorm": 100.68,
            "thresholdP10": 71.61,
            "thresholdP20": 87.53
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 27.4,
            "accumNorm": 100.23,
            "thresholdP10": 73.71,
            "thresholdP20": 87.54
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 29.6,
            "accumNorm": 100.72,
            "thresholdP10": 76.27,
            "thresholdP20": 83.66
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 30.6,
            "accumNorm": 100.81,
            "thresholdP10": 76.9,
            "thresholdP20": 83.99
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 33.1,
            "accumNorm": 100.94,
            "thresholdP10": 76.43,
            "thresholdP20": 83.81
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 33.1,
            "accumNorm": 103.32,
            "thresholdP10": 76.38,
            "thresholdP20": 84.22
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 36.1,
            "accumNorm": 107.84,
            "thresholdP10": 76.04,
            "thresholdP20": 84.24
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 39.1,
            "accumNorm": 110.12,
            "thresholdP10": 76.81,
            "thresholdP20": 87.3
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 46.3,
            "accumNorm": 111.43,
            "thresholdP10": 78.75,
            "thresholdP20": 89.98
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 50.8,
            "accumNorm": 113.34,
            "thresholdP10": 80.39,
            "thresholdP20": 90.95
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 50.8,
            "accumNorm": 113.99,
            "thresholdP10": 88.82,
            "thresholdP20": 92.94
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 51.2,
            "accumNorm": 113.75,
            "thresholdP10": 91.86,
            "thresholdP20": 92.98
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 51.3,
            "accumNorm": 116.52,
            "thresholdP10": 87.86,
            "thresholdP20": 93.09
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 51.7,
            "accumNorm": 118.82,
            "thresholdP10": 89.56,
            "thresholdP20": 92.39
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 54.7,
            "accumNorm": 120.57,
            "thresholdP10": 86.7,
            "thresholdP20": 93.5
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 58.7,
            "accumNorm": 122.62,
            "thresholdP10": 87.92,
            "thresholdP20": 95.94
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 63.9,
            "accumNorm": 124.52,
            "thresholdP10": 91.6,
            "thresholdP20": 97.02
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 64.4,
            "accumNorm": 126.64,
            "thresholdP10": 96.32,
            "thresholdP20": 99.47
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 64.4,
            "accumNorm": 127.65,
            "thresholdP10": 96.98,
            "thresholdP20": 103.69
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 64.4,
            "accumNorm": 127.32,
            "thresholdP10": 100.48,
            "thresholdP20": 105.99
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 64.5,
            "accumNorm": 131.08,
            "thresholdP10": 101.11,
            "thresholdP20": 108.51
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 71.9,
            "accumNorm": 134.91,
            "thresholdP10": 104.82,
            "thresholdP20": 111.78
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 80.4,
            "accumNorm": 138.33,
            "thresholdP10": 104.14,
            "thresholdP20": 114.01
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 86.2,
            "accumNorm": 147.14,
            "thresholdP10": 102.52,
            "thresholdP20": 112.96
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 97.4,
            "accumNorm": 152.11,
            "thresholdP10": 101.1,
            "thresholdP20": 116.7
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 97.9,
            "accumNorm": 152.75,
            "thresholdP10": 102.54,
            "thresholdP20": 118.56
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 98,
            "accumNorm": 155.23,
            "thresholdP10": 111.18,
            "thresholdP20": 127.93
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 98,
            "accumNorm": 153.14,
            "thresholdP10": 112.74,
            "thresholdP20": 133.68
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 98,
            "accumNorm": 163.01,
            "thresholdP10": 115.68,
            "thresholdP20": 136.81
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 98,
            "accumNorm": 164.53,
            "thresholdP10": 118.96,
            "thresholdP20": 136.76
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 98,
            "accumNorm": 171.72,
            "thresholdP10": 120.45,
            "thresholdP20": 137.1
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 101.8,
            "accumNorm": 181.74,
            "thresholdP10": 125.32,
            "thresholdP20": 138.34
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 102.8,
            "accumNorm": 187.25,
            "thresholdP10": 129.25,
            "thresholdP20": 139.98
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 103.1,
            "accumNorm": 188.96,
            "thresholdP10": 132.64,
            "thresholdP20": 151.94
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 103.1,
            "accumNorm": 191.52,
            "thresholdP10": 135.18,
            "thresholdP20": 148.07
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 103.8,
            "accumNorm": 197.78,
            "thresholdP10": 134.79,
            "thresholdP20": 153.89
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 105.4,
            "accumNorm": 202.05,
            "thresholdP10": 135.43,
            "thresholdP20": 166.18
          }
        ]
      },
      "90": {
        "accumObs": 170.1,
        "accumNorm": 239.8,
        "anomalyPct": -29.1,
        "percentile": 3,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 41.3,
          "correlacionVentana": 0.963,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.1,
            "accumNorm": 36.85,
            "thresholdP10": 12.99,
            "thresholdP20": 19
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.3,
            "accumNorm": 37.82,
            "thresholdP10": 13.91,
            "thresholdP20": 18.96
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.3,
            "accumNorm": 38.46,
            "thresholdP10": 14.65,
            "thresholdP20": 18.94
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 0.6,
            "accumNorm": 39.41,
            "thresholdP10": 14.7,
            "thresholdP20": 21.29
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 3.7,
            "accumNorm": 40.64,
            "thresholdP10": 15.71,
            "thresholdP20": 26.14
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 6.1,
            "accumNorm": 43.23,
            "thresholdP10": 16.66,
            "thresholdP20": 26.65
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 8.1,
            "accumNorm": 45.17,
            "thresholdP10": 19.39,
            "thresholdP20": 28
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 11.4,
            "accumNorm": 45.96,
            "thresholdP10": 19.77,
            "thresholdP20": 30.48
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 11.4,
            "accumNorm": 46.75,
            "thresholdP10": 19.78,
            "thresholdP20": 31.02
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 11.8,
            "accumNorm": 48.37,
            "thresholdP10": 19.76,
            "thresholdP20": 32.31
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 12.9,
            "accumNorm": 49.32,
            "thresholdP10": 20.05,
            "thresholdP20": 32.5
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 15.3,
            "accumNorm": 49.85,
            "thresholdP10": 19.67,
            "thresholdP20": 32.8
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 16.9,
            "accumNorm": 51.74,
            "thresholdP10": 21.58,
            "thresholdP20": 33.41
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 18.3,
            "accumNorm": 52.55,
            "thresholdP10": 25.23,
            "thresholdP20": 35.41
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 24,
            "accumNorm": 52.47,
            "thresholdP10": 26.32,
            "thresholdP20": 37.32
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 30.8,
            "accumNorm": 53.62,
            "thresholdP10": 27.91,
            "thresholdP20": 37.75
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 37.3,
            "accumNorm": 54.94,
            "thresholdP10": 29.8,
            "thresholdP20": 38.29
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 38.1,
            "accumNorm": 55.91,
            "thresholdP10": 30.71,
            "thresholdP20": 40.83
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 41.6,
            "accumNorm": 58.66,
            "thresholdP10": 31.76,
            "thresholdP20": 42.64
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 43.9,
            "accumNorm": 60.01,
            "thresholdP10": 33.12,
            "thresholdP20": 42.7
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 49.4,
            "accumNorm": 62.32,
            "thresholdP10": 34.44,
            "thresholdP20": 43.3
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 51.5,
            "accumNorm": 62.72,
            "thresholdP10": 36.37,
            "thresholdP20": 44.47
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 55.4,
            "accumNorm": 64.43,
            "thresholdP10": 41.68,
            "thresholdP20": 45.69
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 57.2,
            "accumNorm": 66.15,
            "thresholdP10": 43.6,
            "thresholdP20": 48.83
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 58.3,
            "accumNorm": 68.05,
            "thresholdP10": 43.6,
            "thresholdP20": 48.83
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 59,
            "accumNorm": 70.53,
            "thresholdP10": 43.73,
            "thresholdP20": 49.41
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 60.6,
            "accumNorm": 71.86,
            "thresholdP10": 43.73,
            "thresholdP20": 51.32
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 63.3,
            "accumNorm": 78.74,
            "thresholdP10": 45.03,
            "thresholdP20": 53.92
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 64.4,
            "accumNorm": 79.33,
            "thresholdP10": 48.17,
            "thresholdP20": 54.76
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 64.7,
            "accumNorm": 80.43,
            "thresholdP10": 48.17,
            "thresholdP20": 55.11
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 65.1,
            "accumNorm": 81.3,
            "thresholdP10": 49.17,
            "thresholdP20": 56.97
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 65.4,
            "accumNorm": 85.73,
            "thresholdP10": 51.89,
            "thresholdP20": 57.02
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 65.4,
            "accumNorm": 89.64,
            "thresholdP10": 52.94,
            "thresholdP20": 57.09
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 66,
            "accumNorm": 91.69,
            "thresholdP10": 53.67,
            "thresholdP20": 57.21
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 66,
            "accumNorm": 92.71,
            "thresholdP10": 55.14,
            "thresholdP20": 58.37
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 68.9,
            "accumNorm": 93.17,
            "thresholdP10": 58.29,
            "thresholdP20": 64.21
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 72.2,
            "accumNorm": 93.33,
            "thresholdP10": 62.25,
            "thresholdP20": 68.64
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 73.7,
            "accumNorm": 94.21,
            "thresholdP10": 65.53,
            "thresholdP20": 75.01
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 75.3,
            "accumNorm": 97.33,
            "thresholdP10": 66.87,
            "thresholdP20": 77.35
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 75.6,
            "accumNorm": 101.64,
            "thresholdP10": 67.48,
            "thresholdP20": 78.24
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 76.4,
            "accumNorm": 104.36,
            "thresholdP10": 68.06,
            "thresholdP20": 79.77
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 77.3,
            "accumNorm": 104.94,
            "thresholdP10": 68.42,
            "thresholdP20": 80.81
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 77.3,
            "accumNorm": 104.99,
            "thresholdP10": 70.53,
            "thresholdP20": 81.61
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 77.3,
            "accumNorm": 105.81,
            "thresholdP10": 70.37,
            "thresholdP20": 82.43
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 80.1,
            "accumNorm": 107.8,
            "thresholdP10": 70.28,
            "thresholdP20": 84.59
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 82.3,
            "accumNorm": 108.14,
            "thresholdP10": 70.48,
            "thresholdP20": 87.24
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 83.3,
            "accumNorm": 110.82,
            "thresholdP10": 76.35,
            "thresholdP20": 89
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 83.3,
            "accumNorm": 112.75,
            "thresholdP10": 76,
            "thresholdP20": 90.13
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 83.3,
            "accumNorm": 114.01,
            "thresholdP10": 79.09,
            "thresholdP20": 91.3
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 83.3,
            "accumNorm": 117.42,
            "thresholdP10": 85.02,
            "thresholdP20": 92.5
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 84.3,
            "accumNorm": 115.62,
            "thresholdP10": 87.27,
            "thresholdP20": 94.87
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 85.9,
            "accumNorm": 116.29,
            "thresholdP10": 88.29,
            "thresholdP20": 95.71
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 88.5,
            "accumNorm": 119.58,
            "thresholdP10": 93.38,
            "thresholdP20": 98.21
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 90.6,
            "accumNorm": 118.93,
            "thresholdP10": 94.94,
            "thresholdP20": 98.39
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 92.1,
            "accumNorm": 119.11,
            "thresholdP10": 94.75,
            "thresholdP20": 100.6
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 94.3,
            "accumNorm": 122.38,
            "thresholdP10": 96.5,
            "thresholdP20": 101.87
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 95.2,
            "accumNorm": 127.57,
            "thresholdP10": 97.92,
            "thresholdP20": 103.08
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 97.8,
            "accumNorm": 128.99,
            "thresholdP10": 97.79,
            "thresholdP20": 103.09
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 97.8,
            "accumNorm": 132.2,
            "thresholdP10": 97.69,
            "thresholdP20": 105.41
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 100.8,
            "accumNorm": 135.34,
            "thresholdP10": 100.98,
            "thresholdP20": 109.44
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 103.8,
            "accumNorm": 138.45,
            "thresholdP10": 102.73,
            "thresholdP20": 109.81
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 111,
            "accumNorm": 140.82,
            "thresholdP10": 102.69,
            "thresholdP20": 114.51
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 115.4,
            "accumNorm": 142.02,
            "thresholdP10": 103.69,
            "thresholdP20": 113.93
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 115.4,
            "accumNorm": 143.63,
            "thresholdP10": 106.89,
            "thresholdP20": 115.46
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 115.8,
            "accumNorm": 148.34,
            "thresholdP10": 106.91,
            "thresholdP20": 118.18
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 116,
            "accumNorm": 151.76,
            "thresholdP10": 111.17,
            "thresholdP20": 119.64
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 116.4,
            "accumNorm": 155.45,
            "thresholdP10": 114.25,
            "thresholdP20": 122.2
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 119.4,
            "accumNorm": 159.07,
            "thresholdP10": 114.78,
            "thresholdP20": 123.86
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 123.3,
            "accumNorm": 163.7,
            "thresholdP10": 118.83,
            "thresholdP20": 125.28
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 128.5,
            "accumNorm": 166.98,
            "thresholdP10": 120.54,
            "thresholdP20": 129.98
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 129.1,
            "accumNorm": 177.09,
            "thresholdP10": 120.96,
            "thresholdP20": 132.63
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 129.1,
            "accumNorm": 179.69,
            "thresholdP10": 123.33,
            "thresholdP20": 134.33
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 129.1,
            "accumNorm": 179.63,
            "thresholdP10": 125.7,
            "thresholdP20": 137.82
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 129.2,
            "accumNorm": 183.8,
            "thresholdP10": 132.77,
            "thresholdP20": 140.35
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 136.5,
            "accumNorm": 183.96,
            "thresholdP10": 134.91,
            "thresholdP20": 144.15
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 145.1,
            "accumNorm": 187.75,
            "thresholdP10": 136.19,
            "thresholdP20": 145.88
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 150.9,
            "accumNorm": 191.22,
            "thresholdP10": 139.61,
            "thresholdP20": 148.85
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 162,
            "accumNorm": 197.29,
            "thresholdP10": 144.42,
            "thresholdP20": 158.25
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 162.6,
            "accumNorm": 198.92,
            "thresholdP10": 147.3,
            "thresholdP20": 167.76
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 162.7,
            "accumNorm": 201.4,
            "thresholdP10": 164.49,
            "thresholdP20": 169.74
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 162.7,
            "accumNorm": 206.78,
            "thresholdP10": 164.4,
            "thresholdP20": 175.65
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 162.7,
            "accumNorm": 212.48,
            "thresholdP10": 162.82,
            "thresholdP20": 183.2
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 162.7,
            "accumNorm": 216.23,
            "thresholdP10": 171.41,
            "thresholdP20": 185.35
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 162.7,
            "accumNorm": 220.45,
            "thresholdP10": 180.89,
            "thresholdP20": 190.75
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 166.5,
            "accumNorm": 218.15,
            "thresholdP10": 181.49,
            "thresholdP20": 199.19
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 167.5,
            "accumNorm": 221.85,
            "thresholdP10": 181.58,
            "thresholdP20": 204.79
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 167.8,
            "accumNorm": 232.18,
            "thresholdP10": 185.54,
            "thresholdP20": 206.95
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 167.8,
            "accumNorm": 235.07,
            "thresholdP10": 189.89,
            "thresholdP20": 208.83
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 168.5,
            "accumNorm": 238.32,
            "thresholdP10": 193.08,
            "thresholdP20": 212.86
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 170.1,
            "accumNorm": 239.79,
            "thresholdP10": 202.58,
            "thresholdP20": 216.74
          }
        ]
      }
    }
  },
  {
    "id": "espinar",
    "ubigeo": "210000",
    "departamento": "CUSCO",
    "provincia": "ESPINAR",
    "distrito": "ESPINAR",
    "lat": -14.7936,
    "lon": -71.4128,
    "altitud": 3928,
    "svgX": 318.6,
    "svgY": 315.2,
    "celdaPisco": {
      "lat": -14.75,
      "lon": -71.45,
      "distKm": 6.29,
      "latIdx": 167,
      "lonIdx": 99
    },
    "windows": {
      "30": {
        "accumObs": 60.1,
        "accumNorm": 140.8,
        "anomalyPct": -57.3,
        "percentile": 4.6,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 65.3,
          "correlacionVentana": 0.927,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 1.2,
            "accumNorm": 69.9,
            "thresholdP10": 37.25,
            "thresholdP20": 48.41
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 7.4,
            "accumNorm": 72.02,
            "thresholdP10": 36.63,
            "thresholdP20": 43.09
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 12.7,
            "accumNorm": 73.13,
            "thresholdP10": 40.06,
            "thresholdP20": 55.62
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 12.7,
            "accumNorm": 77.25,
            "thresholdP10": 42.54,
            "thresholdP20": 61.52
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 12.9,
            "accumNorm": 77.63,
            "thresholdP10": 45.47,
            "thresholdP20": 62.23
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 12.9,
            "accumNorm": 75.63,
            "thresholdP10": 48.16,
            "thresholdP20": 60.81
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 13,
            "accumNorm": 73.91,
            "thresholdP10": 52.85,
            "thresholdP20": 61.58
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 14.5,
            "accumNorm": 73.34,
            "thresholdP10": 52.02,
            "thresholdP20": 58.51
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 16.5,
            "accumNorm": 77.04,
            "thresholdP10": 51.69,
            "thresholdP20": 59.86
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 20.5,
            "accumNorm": 79.54,
            "thresholdP10": 51.48,
            "thresholdP20": 61.31
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 20.9,
            "accumNorm": 80.69,
            "thresholdP10": 56.18,
            "thresholdP20": 62.44
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 20.9,
            "accumNorm": 83.12,
            "thresholdP10": 59.14,
            "thresholdP20": 59.93
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 20.9,
            "accumNorm": 81.38,
            "thresholdP10": 55.39,
            "thresholdP20": 62.02
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 21.2,
            "accumNorm": 81.45,
            "thresholdP10": 55.22,
            "thresholdP20": 62.62
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 25.3,
            "accumNorm": 86.55,
            "thresholdP10": 62.24,
            "thresholdP20": 64.1
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 33.1,
            "accumNorm": 90.09,
            "thresholdP10": 51.49,
            "thresholdP20": 64.7
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 35.8,
            "accumNorm": 91.67,
            "thresholdP10": 55.96,
            "thresholdP20": 68.42
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 42.3,
            "accumNorm": 97.82,
            "thresholdP10": 60.52,
            "thresholdP20": 72.69
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 44.4,
            "accumNorm": 98.78,
            "thresholdP10": 58.1,
            "thresholdP20": 73.38
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 44.4,
            "accumNorm": 102.86,
            "thresholdP10": 58.37,
            "thresholdP20": 75.86
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 44.4,
            "accumNorm": 104.53,
            "thresholdP10": 59.69,
            "thresholdP20": 78.63
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 44.4,
            "accumNorm": 109.75,
            "thresholdP10": 63.48,
            "thresholdP20": 83.32
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 44.4,
            "accumNorm": 118.11,
            "thresholdP10": 74.51,
            "thresholdP20": 87.39
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 44.4,
            "accumNorm": 119.78,
            "thresholdP10": 77.23,
            "thresholdP20": 94.88
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 49,
            "accumNorm": 121.31,
            "thresholdP10": 71.7,
            "thresholdP20": 95.36
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 53.8,
            "accumNorm": 125.66,
            "thresholdP10": 63.12,
            "thresholdP20": 95.6
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 54.9,
            "accumNorm": 132.25,
            "thresholdP10": 65.66,
            "thresholdP20": 94.84
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 55.8,
            "accumNorm": 136.87,
            "thresholdP10": 71.81,
            "thresholdP20": 97.71
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 58.3,
            "accumNorm": 139.06,
            "thresholdP10": 77.02,
            "thresholdP20": 100.78
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 60.1,
            "accumNorm": 140.82,
            "thresholdP10": 83.57,
            "thresholdP20": 97.17
          }
        ]
      },
      "60": {
        "accumObs": 97.7,
        "accumNorm": 208.7,
        "anomalyPct": -53.2,
        "percentile": 1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 65.3,
          "correlacionVentana": 0.951,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.6,
            "accumNorm": 79.72,
            "thresholdP10": 52.54,
            "thresholdP20": 56.09
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 0.9,
            "accumNorm": 80.17,
            "thresholdP10": 54.27,
            "thresholdP20": 61.14
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 0.9,
            "accumNorm": 80.15,
            "thresholdP10": 55.36,
            "thresholdP20": 64.01
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 2.2,
            "accumNorm": 79.9,
            "thresholdP10": 55.34,
            "thresholdP20": 65.01
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 2.5,
            "accumNorm": 82.88,
            "thresholdP10": 56.94,
            "thresholdP20": 67.57
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 3.6,
            "accumNorm": 85.92,
            "thresholdP10": 56.84,
            "thresholdP20": 68.28
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 5.3,
            "accumNorm": 91.75,
            "thresholdP10": 56.87,
            "thresholdP20": 72.28
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 7.2,
            "accumNorm": 94.08,
            "thresholdP10": 57.27,
            "thresholdP20": 72.93
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 9.1,
            "accumNorm": 99.85,
            "thresholdP10": 56.11,
            "thresholdP20": 76.22
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 9.9,
            "accumNorm": 101.62,
            "thresholdP10": 59.08,
            "thresholdP20": 76.71
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 10.1,
            "accumNorm": 104.15,
            "thresholdP10": 63.76,
            "thresholdP20": 76.74
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 14.2,
            "accumNorm": 107.83,
            "thresholdP10": 69.94,
            "thresholdP20": 78.17
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 15.8,
            "accumNorm": 109.72,
            "thresholdP10": 73.82,
            "thresholdP20": 77.66
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 17.2,
            "accumNorm": 110.2,
            "thresholdP10": 74.71,
            "thresholdP20": 80.57
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 20.6,
            "accumNorm": 114.47,
            "thresholdP10": 74.63,
            "thresholdP20": 80.93
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 22.3,
            "accumNorm": 113.85,
            "thresholdP10": 73.46,
            "thresholdP20": 81.31
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 23,
            "accumNorm": 116.58,
            "thresholdP10": 72.7,
            "thresholdP20": 83.12
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 23.1,
            "accumNorm": 117.31,
            "thresholdP10": 72.23,
            "thresholdP20": 83.05
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 23.1,
            "accumNorm": 118.95,
            "thresholdP10": 72.02,
            "thresholdP20": 84.71
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 23.1,
            "accumNorm": 117.85,
            "thresholdP10": 76.57,
            "thresholdP20": 87.52
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 23.6,
            "accumNorm": 119.41,
            "thresholdP10": 80.37,
            "thresholdP20": 86.96
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 25.9,
            "accumNorm": 119.41,
            "thresholdP10": 77.94,
            "thresholdP20": 87.49
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 27.7,
            "accumNorm": 119.39,
            "thresholdP10": 81.13,
            "thresholdP20": 90.41
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 29.1,
            "accumNorm": 119.55,
            "thresholdP10": 80.47,
            "thresholdP20": 91.43
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 30.9,
            "accumNorm": 117.63,
            "thresholdP10": 78.05,
            "thresholdP20": 91.84
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 33,
            "accumNorm": 117.11,
            "thresholdP10": 79.1,
            "thresholdP20": 92.47
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 34.6,
            "accumNorm": 115.11,
            "thresholdP10": 80.15,
            "thresholdP20": 93.64
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 36.5,
            "accumNorm": 114.34,
            "thresholdP10": 82.82,
            "thresholdP20": 94.23
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 36.5,
            "accumNorm": 118.2,
            "thresholdP10": 81.88,
            "thresholdP20": 94.49
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 37.6,
            "accumNorm": 122.26,
            "thresholdP10": 83.8,
            "thresholdP20": 99.17
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 38.8,
            "accumNorm": 125.55,
            "thresholdP10": 84.22,
            "thresholdP20": 99.08
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 45,
            "accumNorm": 126.4,
            "thresholdP10": 85.53,
            "thresholdP20": 96.02
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 50.3,
            "accumNorm": 128.08,
            "thresholdP10": 85.56,
            "thresholdP20": 99.36
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 50.3,
            "accumNorm": 128.74,
            "thresholdP10": 88.13,
            "thresholdP20": 101.97
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 50.6,
            "accumNorm": 129.32,
            "thresholdP10": 90.03,
            "thresholdP20": 99.75
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 50.6,
            "accumNorm": 130.83,
            "thresholdP10": 90.63,
            "thresholdP20": 98.28
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 50.7,
            "accumNorm": 131.93,
            "thresholdP10": 91.78,
            "thresholdP20": 96.35
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 52.1,
            "accumNorm": 136.01,
            "thresholdP10": 91.33,
            "thresholdP20": 98.39
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 54.1,
            "accumNorm": 137.77,
            "thresholdP10": 94.78,
            "thresholdP20": 99.41
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 58.1,
            "accumNorm": 137.49,
            "thresholdP10": 99.75,
            "thresholdP20": 106.53
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 58.6,
            "accumNorm": 139.67,
            "thresholdP10": 100.99,
            "thresholdP20": 108.45
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 58.6,
            "accumNorm": 138.28,
            "thresholdP10": 97.9,
            "thresholdP20": 111.65
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 58.6,
            "accumNorm": 138.85,
            "thresholdP10": 97.7,
            "thresholdP20": 114.29
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 58.9,
            "accumNorm": 141.98,
            "thresholdP10": 105.64,
            "thresholdP20": 114.2
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 62.9,
            "accumNorm": 139.75,
            "thresholdP10": 112.64,
            "thresholdP20": 120.86
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 70.7,
            "accumNorm": 145.14,
            "thresholdP10": 112.01,
            "thresholdP20": 123.96
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 73.5,
            "accumNorm": 152.13,
            "thresholdP10": 116.18,
            "thresholdP20": 125.88
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 79.9,
            "accumNorm": 157.53,
            "thresholdP10": 120.46,
            "thresholdP20": 126.84
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 82,
            "accumNorm": 162.02,
            "thresholdP10": 122.77,
            "thresholdP20": 125.66
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 82,
            "accumNorm": 166.7,
            "thresholdP10": 124.59,
            "thresholdP20": 126.33
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 82,
            "accumNorm": 170.71,
            "thresholdP10": 126.39,
            "thresholdP20": 127.91
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 82,
            "accumNorm": 171.31,
            "thresholdP10": 127.46,
            "thresholdP20": 135.4
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 82,
            "accumNorm": 174.92,
            "thresholdP10": 124.88,
            "thresholdP20": 143.42
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 82,
            "accumNorm": 177.06,
            "thresholdP10": 128.97,
            "thresholdP20": 147.76
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 86.7,
            "accumNorm": 177.96,
            "thresholdP10": 131.85,
            "thresholdP20": 149.46
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 91.5,
            "accumNorm": 184.49,
            "thresholdP10": 134.4,
            "thresholdP20": 157.05
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 92.5,
            "accumNorm": 189.5,
            "thresholdP10": 135.37,
            "thresholdP20": 162.54
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 93.4,
            "accumNorm": 195.33,
            "thresholdP10": 134.41,
            "thresholdP20": 163.01
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 96,
            "accumNorm": 202.7,
            "thresholdP10": 134.74,
            "thresholdP20": 166.94
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 97.7,
            "accumNorm": 208.68,
            "thresholdP10": 142.56,
            "thresholdP20": 170.79
          }
        ]
      },
      "90": {
        "accumObs": 154.9,
        "accumNorm": 263.8,
        "anomalyPct": -41.3,
        "percentile": 1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 65.3,
          "correlacionVentana": 0.958,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.2,
            "accumNorm": 38.4,
            "thresholdP10": 9.6,
            "thresholdP20": 21.48
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.3,
            "accumNorm": 41.32,
            "thresholdP10": 12.01,
            "thresholdP20": 21.78
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.3,
            "accumNorm": 42.05,
            "thresholdP10": 12.01,
            "thresholdP20": 21.82
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 1,
            "accumNorm": 43.64,
            "thresholdP10": 12.22,
            "thresholdP20": 22.46
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 2.8,
            "accumNorm": 44.82,
            "thresholdP10": 18.16,
            "thresholdP20": 23.01
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 6,
            "accumNorm": 45.23,
            "thresholdP10": 18.55,
            "thresholdP20": 23.13
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 8.9,
            "accumNorm": 47.47,
            "thresholdP10": 19.01,
            "thresholdP20": 27.03
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 13.5,
            "accumNorm": 49.08,
            "thresholdP10": 20.07,
            "thresholdP20": 28.03
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 13.5,
            "accumNorm": 50.87,
            "thresholdP10": 20.61,
            "thresholdP20": 28.02
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 13.8,
            "accumNorm": 51.4,
            "thresholdP10": 21.8,
            "thresholdP20": 28.4
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 14.8,
            "accumNorm": 53.53,
            "thresholdP10": 21.93,
            "thresholdP20": 29.5
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 16.1,
            "accumNorm": 54.22,
            "thresholdP10": 21.86,
            "thresholdP20": 31.12
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 17.3,
            "accumNorm": 55.03,
            "thresholdP10": 22.17,
            "thresholdP20": 32.36
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 20.2,
            "accumNorm": 56.86,
            "thresholdP10": 25.34,
            "thresholdP20": 32.78
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 24.9,
            "accumNorm": 57.63,
            "thresholdP10": 25.84,
            "thresholdP20": 33.43
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 29.6,
            "accumNorm": 61.54,
            "thresholdP10": 30.24,
            "thresholdP20": 34.83
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 33,
            "accumNorm": 63.91,
            "thresholdP10": 32.29,
            "thresholdP20": 37
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 33.2,
            "accumNorm": 67.39,
            "thresholdP10": 32.41,
            "thresholdP20": 39.81
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 34.4,
            "accumNorm": 72.26,
            "thresholdP10": 32.78,
            "thresholdP20": 39.71
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 35.7,
            "accumNorm": 72.7,
            "thresholdP10": 33.81,
            "thresholdP20": 40.85
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 42.5,
            "accumNorm": 73.05,
            "thresholdP10": 38.11,
            "thresholdP20": 41.84
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 44.3,
            "accumNorm": 73.48,
            "thresholdP10": 38.27,
            "thresholdP20": 43.47
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 47.5,
            "accumNorm": 74.88,
            "thresholdP10": 39.4,
            "thresholdP20": 48.14
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 49.3,
            "accumNorm": 76.16,
            "thresholdP10": 44.88,
            "thresholdP20": 48.14
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 50.1,
            "accumNorm": 80.2,
            "thresholdP10": 46.6,
            "thresholdP20": 49.88
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 50.6,
            "accumNorm": 81.44,
            "thresholdP10": 47.61,
            "thresholdP20": 53.44
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 51.3,
            "accumNorm": 84.62,
            "thresholdP10": 51.67,
            "thresholdP20": 56.04
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 53.1,
            "accumNorm": 86.27,
            "thresholdP10": 54.51,
            "thresholdP20": 56.57
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 54.4,
            "accumNorm": 87.3,
            "thresholdP10": 54.85,
            "thresholdP20": 59.06
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 57.1,
            "accumNorm": 90.78,
            "thresholdP10": 54.94,
            "thresholdP20": 60.91
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 57.8,
            "accumNorm": 91.52,
            "thresholdP10": 55.47,
            "thresholdP20": 65.19
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 58.1,
            "accumNorm": 93.33,
            "thresholdP10": 56.83,
            "thresholdP20": 67.28
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 58.1,
            "accumNorm": 94.65,
            "thresholdP10": 58.66,
            "thresholdP20": 67.28
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 59.3,
            "accumNorm": 94.7,
            "thresholdP10": 58.63,
            "thresholdP20": 67.13
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 59.7,
            "accumNorm": 97.49,
            "thresholdP10": 60.89,
            "thresholdP20": 70.04
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 60.7,
            "accumNorm": 98.7,
            "thresholdP10": 68.1,
            "thresholdP20": 72.02
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 62.5,
            "accumNorm": 101.06,
            "thresholdP10": 71.3,
            "thresholdP20": 76.11
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 64.3,
            "accumNorm": 104.73,
            "thresholdP10": 71.77,
            "thresholdP20": 81.27
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 66.2,
            "accumNorm": 109.38,
            "thresholdP10": 72.94,
            "thresholdP20": 83.19
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 67,
            "accumNorm": 114.54,
            "thresholdP10": 73.03,
            "thresholdP20": 84.09
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 67.2,
            "accumNorm": 118.09,
            "thresholdP10": 73.88,
            "thresholdP20": 86.33
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 71.3,
            "accumNorm": 119.56,
            "thresholdP10": 76.94,
            "thresholdP20": 86.33
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 72.9,
            "accumNorm": 122.67,
            "thresholdP10": 82.72,
            "thresholdP20": 86.53
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 74.3,
            "accumNorm": 125.69,
            "thresholdP10": 83.49,
            "thresholdP20": 92.85
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 77.7,
            "accumNorm": 126.97,
            "thresholdP10": 83.82,
            "thresholdP20": 92.92
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 79.4,
            "accumNorm": 130.71,
            "thresholdP10": 83.96,
            "thresholdP20": 93.74
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 80.1,
            "accumNorm": 136.3,
            "thresholdP10": 84.65,
            "thresholdP20": 94.87
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 80.2,
            "accumNorm": 140.24,
            "thresholdP10": 85.86,
            "thresholdP20": 95.34
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 80.2,
            "accumNorm": 144.22,
            "thresholdP10": 88.8,
            "thresholdP20": 95.42
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 80.2,
            "accumNorm": 144.97,
            "thresholdP10": 94.61,
            "thresholdP20": 101.27
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 80.8,
            "accumNorm": 147.9,
            "thresholdP10": 95.09,
            "thresholdP20": 108.01
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 83,
            "accumNorm": 151.75,
            "thresholdP10": 95.5,
            "thresholdP20": 109.99
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 84.8,
            "accumNorm": 152.09,
            "thresholdP10": 95.31,
            "thresholdP20": 115.2
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 86.3,
            "accumNorm": 154.34,
            "thresholdP10": 96.81,
            "thresholdP20": 117.17
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 88.1,
            "accumNorm": 156.38,
            "thresholdP10": 98,
            "thresholdP20": 120.34
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 90.1,
            "accumNorm": 156.53,
            "thresholdP10": 99.2,
            "thresholdP20": 121.54
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 91.8,
            "accumNorm": 157.47,
            "thresholdP10": 101,
            "thresholdP20": 122.4
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 93.6,
            "accumNorm": 157.53,
            "thresholdP10": 102.46,
            "thresholdP20": 122.48
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 93.6,
            "accumNorm": 158.41,
            "thresholdP10": 103.05,
            "thresholdP20": 122.58
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 94.8,
            "accumNorm": 166.76,
            "thresholdP10": 104.48,
            "thresholdP20": 129.55
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 95.9,
            "accumNorm": 167.97,
            "thresholdP10": 106.94,
            "thresholdP20": 131.87
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 102.1,
            "accumNorm": 170.75,
            "thresholdP10": 109.71,
            "thresholdP20": 132.71
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 107.5,
            "accumNorm": 175.5,
            "thresholdP10": 113,
            "thresholdP20": 132.71
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 107.5,
            "accumNorm": 178.66,
            "thresholdP10": 113.33,
            "thresholdP20": 133.75
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 107.7,
            "accumNorm": 178.39,
            "thresholdP10": 115.94,
            "thresholdP20": 135.16
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 107.7,
            "accumNorm": 181.96,
            "thresholdP10": 118.49,
            "thresholdP20": 135.16
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 107.8,
            "accumNorm": 184.75,
            "thresholdP10": 124.66,
            "thresholdP20": 135.21
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 109.3,
            "accumNorm": 189.04,
            "thresholdP10": 130.13,
            "thresholdP20": 135.33
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 111.3,
            "accumNorm": 196.46,
            "thresholdP10": 130.27,
            "thresholdP20": 135.22
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 115.3,
            "accumNorm": 203.52,
            "thresholdP10": 130.03,
            "thresholdP20": 136.04
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 115.7,
            "accumNorm": 208.17,
            "thresholdP10": 135.37,
            "thresholdP20": 138.19
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 115.7,
            "accumNorm": 211.42,
            "thresholdP10": 136.18,
            "thresholdP20": 142.09
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 115.7,
            "accumNorm": 211.53,
            "thresholdP10": 137.24,
            "thresholdP20": 145.06
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 116,
            "accumNorm": 211.67,
            "thresholdP10": 140.55,
            "thresholdP20": 145.67
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 120.1,
            "accumNorm": 212.56,
            "thresholdP10": 141.82,
            "thresholdP20": 148.69
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 127.9,
            "accumNorm": 213.78,
            "thresholdP10": 146.12,
            "thresholdP20": 154.31
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 130.6,
            "accumNorm": 212.41,
            "thresholdP10": 148.36,
            "thresholdP20": 157.05
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 137.1,
            "accumNorm": 213.98,
            "thresholdP10": 152.23,
            "thresholdP20": 166.12
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 139.1,
            "accumNorm": 215.55,
            "thresholdP10": 159.64,
            "thresholdP20": 169.24
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 139.1,
            "accumNorm": 219.74,
            "thresholdP10": 159.82,
            "thresholdP20": 174.27
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 139.1,
            "accumNorm": 221.56,
            "thresholdP10": 162.24,
            "thresholdP20": 178.87
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 139.1,
            "accumNorm": 224.2,
            "thresholdP10": 169.64,
            "thresholdP20": 185.93
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 139.1,
            "accumNorm": 228.67,
            "thresholdP10": 170.97,
            "thresholdP20": 191.24
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 139.1,
            "accumNorm": 235.4,
            "thresholdP10": 175.07,
            "thresholdP20": 193.35
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 143.8,
            "accumNorm": 241.85,
            "thresholdP10": 177.49,
            "thresholdP20": 196.62
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 148.6,
            "accumNorm": 244.25,
            "thresholdP10": 179.1,
            "thresholdP20": 205.05
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 149.7,
            "accumNorm": 252.54,
            "thresholdP10": 183.05,
            "thresholdP20": 207.94
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 150.6,
            "accumNorm": 256.5,
            "thresholdP10": 184.16,
            "thresholdP20": 208.29
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 153.1,
            "accumNorm": 259.63,
            "thresholdP10": 188.11,
            "thresholdP20": 210.26
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 154.9,
            "accumNorm": 263.81,
            "thresholdP10": 198.69,
            "thresholdP20": 210.04
          }
        ]
      }
    }
  },
  {
    "id": "livitaca",
    "ubigeo": "210000",
    "departamento": "CUSCO",
    "provincia": "CHUMBIVILCAS",
    "distrito": "LIVITACA",
    "lat": -14.3217,
    "lon": -71.6883,
    "altitud": 3752,
    "svgX": 288.2,
    "svgY": 276,
    "celdaPisco": {
      "lat": -14.35,
      "lon": -71.65,
      "distKm": 5.19,
      "latIdx": 163,
      "lonIdx": 97
    },
    "windows": {
      "30": {
        "accumObs": 69.6,
        "accumNorm": 136.5,
        "anomalyPct": -49,
        "percentile": 1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 45.3,
          "correlacionVentana": 0.918,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 2.6,
            "accumNorm": 68.4,
            "thresholdP10": 38.51,
            "thresholdP20": 45.81
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 12.5,
            "accumNorm": 73.95,
            "thresholdP10": 36.47,
            "thresholdP20": 41.19
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 16.4,
            "accumNorm": 76.55,
            "thresholdP10": 39.67,
            "thresholdP20": 46.76
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 16.5,
            "accumNorm": 78.16,
            "thresholdP10": 42.73,
            "thresholdP20": 52.84
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 16.5,
            "accumNorm": 78.39,
            "thresholdP10": 44.92,
            "thresholdP20": 53.46
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 16.5,
            "accumNorm": 79.69,
            "thresholdP10": 45.77,
            "thresholdP20": 52.7
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 16.5,
            "accumNorm": 81.3,
            "thresholdP10": 47.99,
            "thresholdP20": 52.6
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 17.4,
            "accumNorm": 80.11,
            "thresholdP10": 49.66,
            "thresholdP20": 52.63
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 18.5,
            "accumNorm": 77.36,
            "thresholdP10": 49.61,
            "thresholdP20": 56.59
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 23,
            "accumNorm": 71.87,
            "thresholdP10": 51.04,
            "thresholdP20": 56.16
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 23,
            "accumNorm": 75.14,
            "thresholdP10": 52.63,
            "thresholdP20": 58.6
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 23,
            "accumNorm": 81.22,
            "thresholdP10": 51.66,
            "thresholdP20": 59.29
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 23,
            "accumNorm": 81.46,
            "thresholdP10": 51.07,
            "thresholdP20": 60.77
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 23.3,
            "accumNorm": 84.32,
            "thresholdP10": 51.53,
            "thresholdP20": 62.36
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 31.8,
            "accumNorm": 81.99,
            "thresholdP10": 56.84,
            "thresholdP20": 63.46
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 39.8,
            "accumNorm": 81.63,
            "thresholdP10": 55.6,
            "thresholdP20": 64.11
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 45.2,
            "accumNorm": 85.12,
            "thresholdP10": 56.71,
            "thresholdP20": 62.45
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 54,
            "accumNorm": 91.33,
            "thresholdP10": 56.6,
            "thresholdP20": 66.04
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 56,
            "accumNorm": 96.37,
            "thresholdP10": 54.92,
            "thresholdP20": 69.99
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 56.3,
            "accumNorm": 97.53,
            "thresholdP10": 65.96,
            "thresholdP20": 77.23
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 56.3,
            "accumNorm": 98.17,
            "thresholdP10": 64.95,
            "thresholdP20": 76.22
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 56.3,
            "accumNorm": 100.46,
            "thresholdP10": 69.35,
            "thresholdP20": 83.08
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 56.3,
            "accumNorm": 108.01,
            "thresholdP10": 73.13,
            "thresholdP20": 88.88
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 56.3,
            "accumNorm": 115.04,
            "thresholdP10": 78.65,
            "thresholdP20": 92.58
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 62.2,
            "accumNorm": 120.76,
            "thresholdP10": 82.2,
            "thresholdP20": 97.63
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 66.3,
            "accumNorm": 126.35,
            "thresholdP10": 84.51,
            "thresholdP20": 96.99
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 66.9,
            "accumNorm": 127.7,
            "thresholdP10": 91.69,
            "thresholdP20": 99.13
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 66.9,
            "accumNorm": 128.77,
            "thresholdP10": 89.89,
            "thresholdP20": 100.7
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 68,
            "accumNorm": 132.97,
            "thresholdP10": 89.09,
            "thresholdP20": 102.58
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 69.6,
            "accumNorm": 136.48,
            "thresholdP10": 92.45,
            "thresholdP20": 107.25
          }
        ]
      },
      "60": {
        "accumObs": 114.1,
        "accumNorm": 202.5,
        "anomalyPct": -43.7,
        "percentile": 1,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 45.3,
          "correlacionVentana": 0.955,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.5,
            "accumNorm": 114.47,
            "thresholdP10": 68.9,
            "thresholdP20": 74.21
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 1,
            "accumNorm": 114.33,
            "thresholdP10": 69.27,
            "thresholdP20": 74.24
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 1,
            "accumNorm": 115.72,
            "thresholdP10": 72.4,
            "thresholdP20": 74.26
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 1.4,
            "accumNorm": 118.48,
            "thresholdP10": 71.47,
            "thresholdP20": 74.92
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 1.4,
            "accumNorm": 120.57,
            "thresholdP10": 73.71,
            "thresholdP20": 79.44
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 6.1,
            "accumNorm": 122.73,
            "thresholdP10": 74.81,
            "thresholdP20": 82.99
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 10.6,
            "accumNorm": 123.95,
            "thresholdP10": 74.73,
            "thresholdP20": 95.64
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 12,
            "accumNorm": 124.37,
            "thresholdP10": 74.17,
            "thresholdP20": 101.78
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 13.5,
            "accumNorm": 126.49,
            "thresholdP10": 77.06,
            "thresholdP20": 103.38
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 15.6,
            "accumNorm": 128.19,
            "thresholdP10": 81.26,
            "thresholdP20": 103.63
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 18.2,
            "accumNorm": 131.41,
            "thresholdP10": 86.35,
            "thresholdP20": 104.68
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 20.2,
            "accumNorm": 132.36,
            "thresholdP10": 87.61,
            "thresholdP20": 107.01
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 20.3,
            "accumNorm": 135.31,
            "thresholdP10": 91.41,
            "thresholdP20": 107.94
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 21.1,
            "accumNorm": 136.37,
            "thresholdP10": 95.66,
            "thresholdP20": 111.85
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 23.3,
            "accumNorm": 138.6,
            "thresholdP10": 97.74,
            "thresholdP20": 117.1
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 24.8,
            "accumNorm": 141.02,
            "thresholdP10": 97.91,
            "thresholdP20": 119.45
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 25.8,
            "accumNorm": 140.01,
            "thresholdP10": 100.11,
            "thresholdP20": 123.07
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 25.9,
            "accumNorm": 141.44,
            "thresholdP10": 104.64,
            "thresholdP20": 122.87
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 25.9,
            "accumNorm": 143.46,
            "thresholdP10": 108.07,
            "thresholdP20": 123.35
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 25.9,
            "accumNorm": 149.03,
            "thresholdP10": 114.16,
            "thresholdP20": 128.06
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 26.9,
            "accumNorm": 148.27,
            "thresholdP10": 116.73,
            "thresholdP20": 129.09
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 29.8,
            "accumNorm": 151.32,
            "thresholdP10": 116.98,
            "thresholdP20": 128.39
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 34.9,
            "accumNorm": 151.86,
            "thresholdP10": 120.15,
            "thresholdP20": 130.14
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 38.3,
            "accumNorm": 149.5,
            "thresholdP10": 119.83,
            "thresholdP20": 133.46
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 38.9,
            "accumNorm": 146.2,
            "thresholdP10": 122.42,
            "thresholdP20": 131.97
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 40.2,
            "accumNorm": 147.81,
            "thresholdP10": 119.99,
            "thresholdP20": 130.52
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 40.9,
            "accumNorm": 149.13,
            "thresholdP10": 112.57,
            "thresholdP20": 131.73
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 42.1,
            "accumNorm": 149.98,
            "thresholdP10": 108.59,
            "thresholdP20": 131.78
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 42.1,
            "accumNorm": 153.72,
            "thresholdP10": 108.78,
            "thresholdP20": 130.42
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 44.5,
            "accumNorm": 159.56,
            "thresholdP10": 108.49,
            "thresholdP20": 124.77
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 47.1,
            "accumNorm": 156.25,
            "thresholdP10": 108.48,
            "thresholdP20": 117
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 57,
            "accumNorm": 164.97,
            "thresholdP10": 107.91,
            "thresholdP20": 116.27
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 60.9,
            "accumNorm": 170.06,
            "thresholdP10": 108.88,
            "thresholdP20": 116.46
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 60.9,
            "accumNorm": 169.96,
            "thresholdP10": 109.71,
            "thresholdP20": 119.33
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 60.9,
            "accumNorm": 162.1,
            "thresholdP10": 109.5,
            "thresholdP20": 122
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 60.9,
            "accumNorm": 160.35,
            "thresholdP10": 111.25,
            "thresholdP20": 121.73
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 60.9,
            "accumNorm": 162.15,
            "thresholdP10": 107.25,
            "thresholdP20": 122.96
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 61.8,
            "accumNorm": 164.45,
            "thresholdP10": 111.84,
            "thresholdP20": 123.27
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 62.9,
            "accumNorm": 164.51,
            "thresholdP10": 111.62,
            "thresholdP20": 123.49
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 67.5,
            "accumNorm": 163.98,
            "thresholdP10": 117.29,
            "thresholdP20": 128.08
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 67.5,
            "accumNorm": 162.1,
            "thresholdP10": 124.21,
            "thresholdP20": 129.97
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 67.5,
            "accumNorm": 162.22,
            "thresholdP10": 129.34,
            "thresholdP20": 131.59
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 67.5,
            "accumNorm": 161.19,
            "thresholdP10": 131.1,
            "thresholdP20": 135.25
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 67.8,
            "accumNorm": 159.6,
            "thresholdP10": 132.09,
            "thresholdP20": 141.37
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 76.3,
            "accumNorm": 164.52,
            "thresholdP10": 129.74,
            "thresholdP20": 144.44
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 84.3,
            "accumNorm": 172.35,
            "thresholdP10": 130.18,
            "thresholdP20": 142.95
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 89.7,
            "accumNorm": 173.15,
            "thresholdP10": 129.14,
            "thresholdP20": 141.42
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 98.5,
            "accumNorm": 173.91,
            "thresholdP10": 129.19,
            "thresholdP20": 140.36
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 100.5,
            "accumNorm": 175.44,
            "thresholdP10": 128.75,
            "thresholdP20": 137.93
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 100.8,
            "accumNorm": 174.54,
            "thresholdP10": 134.64,
            "thresholdP20": 151.47
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 100.8,
            "accumNorm": 171.86,
            "thresholdP10": 135.68,
            "thresholdP20": 147.77
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 100.8,
            "accumNorm": 172.97,
            "thresholdP10": 138.56,
            "thresholdP20": 149.74
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 100.8,
            "accumNorm": 175.46,
            "thresholdP10": 138.21,
            "thresholdP20": 149.73
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 100.8,
            "accumNorm": 181.7,
            "thresholdP10": 133.89,
            "thresholdP20": 153.33
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 106.7,
            "accumNorm": 183.85,
            "thresholdP10": 138.47,
            "thresholdP20": 152.83
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 110.8,
            "accumNorm": 188.52,
            "thresholdP10": 147.68,
            "thresholdP20": 153.84
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 111.4,
            "accumNorm": 192.25,
            "thresholdP10": 152.6,
            "thresholdP20": 159.47
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 111.4,
            "accumNorm": 196.54,
            "thresholdP10": 152.25,
            "thresholdP20": 163.31
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 112.5,
            "accumNorm": 195.97,
            "thresholdP10": 145.99,
            "thresholdP20": 164.97
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 114.1,
            "accumNorm": 202.54,
            "thresholdP10": 149.84,
            "thresholdP20": 167.36
          }
        ]
      },
      "90": {
        "accumObs": 207.3,
        "accumNorm": 292.6,
        "anomalyPct": -29.2,
        "percentile": 2.5,
        "catId": "DEFICIT_EXTREMO",
        "catLabel": "Déficit Extremo",
        "catColor": "#dc2626",
        "catBg": "#fee2e2",
        "catBorder": "#fca5a5",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 45.3,
          "correlacionVentana": 0.967,
          "clasificacionDiscrepancia": "Baja"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 0.6,
            "accumNorm": 29.86,
            "thresholdP10": 9.14,
            "thresholdP20": 20.39
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 0.9,
            "accumNorm": 30.81,
            "thresholdP10": 12.4,
            "thresholdP20": 20.51
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 0.9,
            "accumNorm": 30.98,
            "thresholdP10": 12.56,
            "thresholdP20": 20.68
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 2.6,
            "accumNorm": 34.82,
            "thresholdP10": 14.44,
            "thresholdP20": 23.51
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 5.7,
            "accumNorm": 35.16,
            "thresholdP10": 16.61,
            "thresholdP20": 25.32
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 10.4,
            "accumNorm": 38.25,
            "thresholdP10": 19.48,
            "thresholdP20": 26.69
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 13.2,
            "accumNorm": 41.89,
            "thresholdP10": 25.18,
            "thresholdP20": 27.31
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 18.8,
            "accumNorm": 42.8,
            "thresholdP10": 25.9,
            "thresholdP20": 30.32
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 18.8,
            "accumNorm": 48.37,
            "thresholdP10": 26.74,
            "thresholdP20": 31.57
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 18.9,
            "accumNorm": 51.51,
            "thresholdP10": 26.89,
            "thresholdP20": 32.54
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 20.3,
            "accumNorm": 52.82,
            "thresholdP10": 26.84,
            "thresholdP20": 33.8
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 22.4,
            "accumNorm": 59.04,
            "thresholdP10": 26.76,
            "thresholdP20": 34.2
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 23.5,
            "accumNorm": 62.28,
            "thresholdP10": 26.93,
            "thresholdP20": 36.06
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 24.7,
            "accumNorm": 65.39,
            "thresholdP10": 28.14,
            "thresholdP20": 38.02
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 33.3,
            "accumNorm": 68.66,
            "thresholdP10": 31.71,
            "thresholdP20": 40.29
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 44.5,
            "accumNorm": 71.7,
            "thresholdP10": 38.31,
            "thresholdP20": 41.38
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 53.7,
            "accumNorm": 73.53,
            "thresholdP10": 41.48,
            "thresholdP20": 42.74
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 56.6,
            "accumNorm": 75.16,
            "thresholdP10": 42.33,
            "thresholdP20": 43.74
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 58.9,
            "accumNorm": 75.9,
            "thresholdP10": 42.92,
            "thresholdP20": 46.65
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 60.5,
            "accumNorm": 78.46,
            "thresholdP10": 42.97,
            "thresholdP20": 48.7
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 67.6,
            "accumNorm": 82.15,
            "thresholdP10": 44.36,
            "thresholdP20": 51.98
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 69.7,
            "accumNorm": 85.7,
            "thresholdP10": 45.74,
            "thresholdP20": 57.63
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 74.9,
            "accumNorm": 85.95,
            "thresholdP10": 51.16,
            "thresholdP20": 58.7
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 78.6,
            "accumNorm": 88.77,
            "thresholdP10": 57.41,
            "thresholdP20": 62.19
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 80.5,
            "accumNorm": 93.1,
            "thresholdP10": 58.37,
            "thresholdP20": 64.95
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 83.2,
            "accumNorm": 98.63,
            "thresholdP10": 59.6,
            "thresholdP20": 67.27
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 86.9,
            "accumNorm": 107.34,
            "thresholdP10": 65.06,
            "thresholdP20": 67.43
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 90.7,
            "accumNorm": 112.05,
            "thresholdP10": 67.34,
            "thresholdP20": 72.88
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 92.7,
            "accumNorm": 115.7,
            "thresholdP10": 67.29,
            "thresholdP20": 76.43
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 93.2,
            "accumNorm": 117.62,
            "thresholdP10": 67.69,
            "thresholdP20": 76.5
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 93.8,
            "accumNorm": 119.42,
            "thresholdP10": 70.66,
            "thresholdP20": 76.73
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 94.3,
            "accumNorm": 122.21,
            "thresholdP10": 70.99,
            "thresholdP20": 76.74
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 94.3,
            "accumNorm": 124.49,
            "thresholdP10": 75.06,
            "thresholdP20": 76.74
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 94.6,
            "accumNorm": 127.6,
            "thresholdP10": 75.17,
            "thresholdP20": 76.96
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 94.6,
            "accumNorm": 129.27,
            "thresholdP10": 77,
            "thresholdP20": 83.15
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 99.3,
            "accumNorm": 129.79,
            "thresholdP10": 76.99,
            "thresholdP20": 86.81
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 103.8,
            "accumNorm": 130.76,
            "thresholdP10": 77,
            "thresholdP20": 98.47
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 105.3,
            "accumNorm": 133.12,
            "thresholdP10": 77.04,
            "thresholdP20": 105.41
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 106.7,
            "accumNorm": 138.1,
            "thresholdP10": 79.95,
            "thresholdP20": 110.57
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 108.8,
            "accumNorm": 143.35,
            "thresholdP10": 84.45,
            "thresholdP20": 112.57
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 111.5,
            "accumNorm": 143.84,
            "thresholdP10": 89.82,
            "thresholdP20": 114.57
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 113.4,
            "accumNorm": 147.38,
            "thresholdP10": 92.65,
            "thresholdP20": 115.31
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 113.6,
            "accumNorm": 148.85,
            "thresholdP10": 99.45,
            "thresholdP20": 116.04
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 114.4,
            "accumNorm": 151.36,
            "thresholdP10": 108.74,
            "thresholdP20": 117.9
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 116.5,
            "accumNorm": 156.05,
            "thresholdP10": 110.83,
            "thresholdP20": 122.45
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 118.1,
            "accumNorm": 157.91,
            "thresholdP10": 111.1,
            "thresholdP20": 129.07
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 119,
            "accumNorm": 159.28,
            "thresholdP10": 113.39,
            "thresholdP20": 129.44
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 119.1,
            "accumNorm": 160.04,
            "thresholdP10": 117.92,
            "thresholdP20": 130.06
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 119.1,
            "accumNorm": 162.02,
            "thresholdP10": 119.87,
            "thresholdP20": 130.13
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 119.1,
            "accumNorm": 165.43,
            "thresholdP10": 120.55,
            "thresholdP20": 134.45
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 120.1,
            "accumNorm": 166.69,
            "thresholdP10": 128.96,
            "thresholdP20": 135.75
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 123,
            "accumNorm": 167.31,
            "thresholdP10": 129.99,
            "thresholdP20": 136.79
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 128.1,
            "accumNorm": 168.87,
            "thresholdP10": 133.88,
            "thresholdP20": 140.45
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 131.5,
            "accumNorm": 169.56,
            "thresholdP10": 134.09,
            "thresholdP20": 144.21
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 132.2,
            "accumNorm": 171.39,
            "thresholdP10": 135.23,
            "thresholdP20": 145.61
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 133.5,
            "accumNorm": 173.06,
            "thresholdP10": 135.67,
            "thresholdP20": 147.89
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 134.1,
            "accumNorm": 173.75,
            "thresholdP10": 136.71,
            "thresholdP20": 151.53
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 135.3,
            "accumNorm": 174.84,
            "thresholdP10": 138.7,
            "thresholdP20": 151.23
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 135.3,
            "accumNorm": 175.68,
            "thresholdP10": 139.04,
            "thresholdP20": 155.09
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 137.7,
            "accumNorm": 182.02,
            "thresholdP10": 141.73,
            "thresholdP20": 154.99
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 140.3,
            "accumNorm": 183.75,
            "thresholdP10": 142.22,
            "thresholdP20": 155.72
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 150.2,
            "accumNorm": 192.23,
            "thresholdP10": 141.9,
            "thresholdP20": 156.91
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 154.1,
            "accumNorm": 194.32,
            "thresholdP10": 142.13,
            "thresholdP20": 157.87
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 154.2,
            "accumNorm": 198.75,
            "thresholdP10": 143.89,
            "thresholdP20": 158.35
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 154.2,
            "accumNorm": 203.7,
            "thresholdP10": 143.43,
            "thresholdP20": 160.36
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 154.2,
            "accumNorm": 205.23,
            "thresholdP10": 144.14,
            "thresholdP20": 162.32
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 154.2,
            "accumNorm": 210.06,
            "thresholdP10": 149.04,
            "thresholdP20": 163.75
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 155.1,
            "accumNorm": 211.48,
            "thresholdP10": 151.4,
            "thresholdP20": 167.44
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 156.2,
            "accumNorm": 214.84,
            "thresholdP10": 150.39,
            "thresholdP20": 170.51
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 160.7,
            "accumNorm": 216.72,
            "thresholdP10": 150.69,
            "thresholdP20": 171.3
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 160.7,
            "accumNorm": 218.11,
            "thresholdP10": 157.69,
            "thresholdP20": 172.26
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 160.7,
            "accumNorm": 220.07,
            "thresholdP10": 159.17,
            "thresholdP20": 173.85
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 160.7,
            "accumNorm": 221.01,
            "thresholdP10": 159.77,
            "thresholdP20": 175.55
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 161,
            "accumNorm": 226.84,
            "thresholdP10": 162.49,
            "thresholdP20": 186.18
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 169.5,
            "accumNorm": 230.11,
            "thresholdP10": 168.97,
            "thresholdP20": 190.4
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 177.5,
            "accumNorm": 231.18,
            "thresholdP10": 173.1,
            "thresholdP20": 192.61
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 182.9,
            "accumNorm": 233.81,
            "thresholdP10": 179.58,
            "thresholdP20": 197.45
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 191.7,
            "accumNorm": 236.47,
            "thresholdP10": 184.23,
            "thresholdP20": 201.23
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 193.7,
            "accumNorm": 243.74,
            "thresholdP10": 185.88,
            "thresholdP20": 203.82
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 194,
            "accumNorm": 252.28,
            "thresholdP10": 194.06,
            "thresholdP20": 213.17
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 194,
            "accumNorm": 257.2,
            "thresholdP10": 194.76,
            "thresholdP20": 219.83
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 194,
            "accumNorm": 261.03,
            "thresholdP10": 195.83,
            "thresholdP20": 223.4
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 194,
            "accumNorm": 265.51,
            "thresholdP10": 197.51,
            "thresholdP20": 225.46
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 194,
            "accumNorm": 266.27,
            "thresholdP10": 198.52,
            "thresholdP20": 227.2
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 199.9,
            "accumNorm": 268.77,
            "thresholdP10": 208.81,
            "thresholdP20": 231.3
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 204,
            "accumNorm": 275.49,
            "thresholdP10": 212.69,
            "thresholdP20": 232.72
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 204.6,
            "accumNorm": 282.12,
            "thresholdP10": 218.16,
            "thresholdP20": 235.05
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 204.6,
            "accumNorm": 286.63,
            "thresholdP10": 229.07,
            "thresholdP20": 238.49
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 205.7,
            "accumNorm": 290.51,
            "thresholdP10": 232.55,
            "thresholdP20": 240.73
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 207.3,
            "accumNorm": 292.62,
            "thresholdP10": 231.13,
            "thresholdP20": 244.42
          }
        ]
      }
    }
  },
  {
    "id": "ocongate",
    "ubigeo": "210000",
    "departamento": "CUSCO",
    "provincia": "QUISPICANCHI",
    "distrito": "OCONGATE",
    "lat": -13.6267,
    "lon": -71.3856,
    "altitud": 3533,
    "svgX": 321.6,
    "svgY": 218.2,
    "celdaPisco": {
      "lat": -13.65,
      "lon": -71.35,
      "distKm": 4.64,
      "latIdx": 156,
      "lonIdx": 100
    },
    "windows": {
      "30": {
        "accumObs": 74.5,
        "accumNorm": 85.6,
        "anomalyPct": -13,
        "percentile": 32.4,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 91.4,
          "correlacionVentana": 0.894,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "12-02",
            "accumObs": 8.2,
            "accumNorm": 66.84,
            "thresholdP10": 37.28,
            "thresholdP20": 46.8
          },
          {
            "day": 2,
            "date": "12-03",
            "accumObs": 10.1,
            "accumNorm": 66.61,
            "thresholdP10": 36.77,
            "thresholdP20": 46.97
          },
          {
            "day": 3,
            "date": "12-04",
            "accumObs": 15.4,
            "accumNorm": 67.84,
            "thresholdP10": 37.53,
            "thresholdP20": 48.22
          },
          {
            "day": 4,
            "date": "12-05",
            "accumObs": 15.5,
            "accumNorm": 68.63,
            "thresholdP10": 37.57,
            "thresholdP20": 48.2
          },
          {
            "day": 5,
            "date": "12-06",
            "accumObs": 16.7,
            "accumNorm": 66.56,
            "thresholdP10": 38.67,
            "thresholdP20": 44.53
          },
          {
            "day": 6,
            "date": "12-07",
            "accumObs": 16.7,
            "accumNorm": 67.7,
            "thresholdP10": 39.64,
            "thresholdP20": 44.24
          },
          {
            "day": 7,
            "date": "12-08",
            "accumObs": 16.8,
            "accumNorm": 70.86,
            "thresholdP10": 40.77,
            "thresholdP20": 46.24
          },
          {
            "day": 8,
            "date": "12-09",
            "accumObs": 16.8,
            "accumNorm": 69.94,
            "thresholdP10": 45.7,
            "thresholdP20": 50.97
          },
          {
            "day": 9,
            "date": "12-10",
            "accumObs": 16.8,
            "accumNorm": 69.72,
            "thresholdP10": 47.88,
            "thresholdP20": 51.13
          },
          {
            "day": 10,
            "date": "12-11",
            "accumObs": 19.7,
            "accumNorm": 67.36,
            "thresholdP10": 50.27,
            "thresholdP20": 51.2
          },
          {
            "day": 11,
            "date": "12-12",
            "accumObs": 20.6,
            "accumNorm": 66.73,
            "thresholdP10": 49.88,
            "thresholdP20": 51.61
          },
          {
            "day": 12,
            "date": "12-13",
            "accumObs": 20.6,
            "accumNorm": 67.1,
            "thresholdP10": 51.76,
            "thresholdP20": 52.99
          },
          {
            "day": 13,
            "date": "12-14",
            "accumObs": 21,
            "accumNorm": 66.73,
            "thresholdP10": 53.69,
            "thresholdP20": 56.91
          },
          {
            "day": 14,
            "date": "12-15",
            "accumObs": 22.9,
            "accumNorm": 68.94,
            "thresholdP10": 56.24,
            "thresholdP20": 60.24
          },
          {
            "day": 15,
            "date": "12-16",
            "accumObs": 38.3,
            "accumNorm": 71.42,
            "thresholdP10": 56.73,
            "thresholdP20": 63.04
          },
          {
            "day": 16,
            "date": "12-17",
            "accumObs": 39.2,
            "accumNorm": 71.46,
            "thresholdP10": 55.55,
            "thresholdP20": 60.9
          },
          {
            "day": 17,
            "date": "12-18",
            "accumObs": 39.2,
            "accumNorm": 72.22,
            "thresholdP10": 58.59,
            "thresholdP20": 61.89
          },
          {
            "day": 18,
            "date": "12-19",
            "accumObs": 44.4,
            "accumNorm": 71.89,
            "thresholdP10": 54.98,
            "thresholdP20": 63.66
          },
          {
            "day": 19,
            "date": "12-20",
            "accumObs": 45,
            "accumNorm": 73,
            "thresholdP10": 56.43,
            "thresholdP20": 64.23
          },
          {
            "day": 20,
            "date": "12-21",
            "accumObs": 49.8,
            "accumNorm": 75.86,
            "thresholdP10": 56.35,
            "thresholdP20": 60.81
          },
          {
            "day": 21,
            "date": "12-22",
            "accumObs": 50.6,
            "accumNorm": 76.74,
            "thresholdP10": 56.5,
            "thresholdP20": 60.04
          },
          {
            "day": 22,
            "date": "12-23",
            "accumObs": 50.8,
            "accumNorm": 79.23,
            "thresholdP10": 56.47,
            "thresholdP20": 57.93
          },
          {
            "day": 23,
            "date": "12-24",
            "accumObs": 52.7,
            "accumNorm": 76.24,
            "thresholdP10": 53.99,
            "thresholdP20": 62.1
          },
          {
            "day": 24,
            "date": "12-25",
            "accumObs": 53.1,
            "accumNorm": 78.49,
            "thresholdP10": 56.15,
            "thresholdP20": 59.09
          },
          {
            "day": 25,
            "date": "12-26",
            "accumObs": 61.7,
            "accumNorm": 82.01,
            "thresholdP10": 55.48,
            "thresholdP20": 58.86
          },
          {
            "day": 26,
            "date": "12-27",
            "accumObs": 68.9,
            "accumNorm": 83.67,
            "thresholdP10": 54.95,
            "thresholdP20": 61.66
          },
          {
            "day": 27,
            "date": "12-28",
            "accumObs": 71.1,
            "accumNorm": 84.93,
            "thresholdP10": 62.49,
            "thresholdP20": 66.49
          },
          {
            "day": 28,
            "date": "12-29",
            "accumObs": 72.2,
            "accumNorm": 88.06,
            "thresholdP10": 59.96,
            "thresholdP20": 64.93
          },
          {
            "day": 29,
            "date": "12-30",
            "accumObs": 73.3,
            "accumNorm": 84.64,
            "thresholdP10": 59.82,
            "thresholdP20": 64.33
          },
          {
            "day": 30,
            "date": "12-31",
            "accumObs": 74.5,
            "accumNorm": 85.62,
            "thresholdP10": 57.42,
            "thresholdP20": 64.64
          }
        ]
      },
      "60": {
        "accumObs": 135.7,
        "accumNorm": 148.8,
        "anomalyPct": -8.8,
        "percentile": 26.1,
        "catId": "DEFICIT_MODERADO",
        "catLabel": "Déficit Moderado",
        "catColor": "#d97706",
        "catBg": "#fef3c7",
        "catBorder": "#fcd34d",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 91.4,
          "correlacionVentana": 0.925,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "11-02",
            "accumObs": 0.2,
            "accumNorm": 80.82,
            "thresholdP10": 51.19,
            "thresholdP20": 60.93
          },
          {
            "day": 2,
            "date": "11-03",
            "accumObs": 2.9,
            "accumNorm": 80.78,
            "thresholdP10": 51.75,
            "thresholdP20": 63.54
          },
          {
            "day": 3,
            "date": "11-04",
            "accumObs": 4.3,
            "accumNorm": 80.51,
            "thresholdP10": 51.67,
            "thresholdP20": 63.74
          },
          {
            "day": 4,
            "date": "11-05",
            "accumObs": 4.3,
            "accumNorm": 81.19,
            "thresholdP10": 51.24,
            "thresholdP20": 63.34
          },
          {
            "day": 5,
            "date": "11-06",
            "accumObs": 5.7,
            "accumNorm": 81.34,
            "thresholdP10": 52,
            "thresholdP20": 63.97
          },
          {
            "day": 6,
            "date": "11-07",
            "accumObs": 11.8,
            "accumNorm": 84.64,
            "thresholdP10": 53.22,
            "thresholdP20": 65.94
          },
          {
            "day": 7,
            "date": "11-08",
            "accumObs": 18.2,
            "accumNorm": 86.59,
            "thresholdP10": 54.07,
            "thresholdP20": 66.3
          },
          {
            "day": 8,
            "date": "11-09",
            "accumObs": 22.8,
            "accumNorm": 88.2,
            "thresholdP10": 56.01,
            "thresholdP20": 66.42
          },
          {
            "day": 9,
            "date": "11-10",
            "accumObs": 23.5,
            "accumNorm": 90.24,
            "thresholdP10": 57.72,
            "thresholdP20": 67.39
          },
          {
            "day": 10,
            "date": "11-11",
            "accumObs": 25.3,
            "accumNorm": 93.82,
            "thresholdP10": 57.75,
            "thresholdP20": 72.02
          },
          {
            "day": 11,
            "date": "11-12",
            "accumObs": 27.2,
            "accumNorm": 94.47,
            "thresholdP10": 59.19,
            "thresholdP20": 72.52
          },
          {
            "day": 12,
            "date": "11-13",
            "accumObs": 31.1,
            "accumNorm": 96.74,
            "thresholdP10": 60.62,
            "thresholdP20": 72.29
          },
          {
            "day": 13,
            "date": "11-14",
            "accumObs": 34.2,
            "accumNorm": 98.7,
            "thresholdP10": 64.83,
            "thresholdP20": 75.26
          },
          {
            "day": 14,
            "date": "11-15",
            "accumObs": 35.6,
            "accumNorm": 100.3,
            "thresholdP10": 65.69,
            "thresholdP20": 71.67
          },
          {
            "day": 15,
            "date": "11-16",
            "accumObs": 36.2,
            "accumNorm": 101.14,
            "thresholdP10": 68.95,
            "thresholdP20": 72.7
          },
          {
            "day": 16,
            "date": "11-17",
            "accumObs": 37.5,
            "accumNorm": 101.41,
            "thresholdP10": 71.3,
            "thresholdP20": 75.27
          },
          {
            "day": 17,
            "date": "11-18",
            "accumObs": 37.5,
            "accumNorm": 97.93,
            "thresholdP10": 70.71,
            "thresholdP20": 80.86
          },
          {
            "day": 18,
            "date": "11-19",
            "accumObs": 38,
            "accumNorm": 98.75,
            "thresholdP10": 70.99,
            "thresholdP20": 81.78
          },
          {
            "day": 19,
            "date": "11-20",
            "accumObs": 38,
            "accumNorm": 99.61,
            "thresholdP10": 71.94,
            "thresholdP20": 82.05
          },
          {
            "day": 20,
            "date": "11-21",
            "accumObs": 38,
            "accumNorm": 101.39,
            "thresholdP10": 73.07,
            "thresholdP20": 85.02
          },
          {
            "day": 21,
            "date": "11-22",
            "accumObs": 44.9,
            "accumNorm": 105.8,
            "thresholdP10": 72.8,
            "thresholdP20": 87.39
          },
          {
            "day": 22,
            "date": "11-23",
            "accumObs": 46.5,
            "accumNorm": 108.07,
            "thresholdP10": 75.62,
            "thresholdP20": 88.27
          },
          {
            "day": 23,
            "date": "11-24",
            "accumObs": 50.3,
            "accumNorm": 109.07,
            "thresholdP10": 76.42,
            "thresholdP20": 86.56
          },
          {
            "day": 24,
            "date": "11-25",
            "accumObs": 52.8,
            "accumNorm": 108.39,
            "thresholdP10": 72.27,
            "thresholdP20": 85.67
          },
          {
            "day": 25,
            "date": "11-26",
            "accumObs": 54.4,
            "accumNorm": 109.1,
            "thresholdP10": 67.31,
            "thresholdP20": 87.54
          },
          {
            "day": 26,
            "date": "11-27",
            "accumObs": 56,
            "accumNorm": 110.31,
            "thresholdP10": 70.11,
            "thresholdP20": 87.52
          },
          {
            "day": 27,
            "date": "11-28",
            "accumObs": 57,
            "accumNorm": 110.41,
            "thresholdP10": 71.85,
            "thresholdP20": 89.4
          },
          {
            "day": 28,
            "date": "11-29",
            "accumObs": 58.8,
            "accumNorm": 109.29,
            "thresholdP10": 71.03,
            "thresholdP20": 89.55
          },
          {
            "day": 29,
            "date": "11-30",
            "accumObs": 58.8,
            "accumNorm": 111.59,
            "thresholdP10": 72.91,
            "thresholdP20": 90.24
          },
          {
            "day": 30,
            "date": "12-01",
            "accumObs": 61.2,
            "accumNorm": 109.75,
            "thresholdP10": 74.71,
            "thresholdP20": 89.22
          },
          {
            "day": 31,
            "date": "12-02",
            "accumObs": 69.4,
            "accumNorm": 111.49,
            "thresholdP10": 74.8,
            "thresholdP20": 89.13
          },
          {
            "day": 32,
            "date": "12-03",
            "accumObs": 71.2,
            "accumNorm": 112.4,
            "thresholdP10": 78.88,
            "thresholdP20": 89.04
          },
          {
            "day": 33,
            "date": "12-04",
            "accumObs": 76.6,
            "accumNorm": 113.65,
            "thresholdP10": 81.67,
            "thresholdP20": 92.32
          },
          {
            "day": 34,
            "date": "12-05",
            "accumObs": 76.7,
            "accumNorm": 114.4,
            "thresholdP10": 88.32,
            "thresholdP20": 92.17
          },
          {
            "day": 35,
            "date": "12-06",
            "accumObs": 77.9,
            "accumNorm": 116.47,
            "thresholdP10": 86.65,
            "thresholdP20": 94.45
          },
          {
            "day": 36,
            "date": "12-07",
            "accumObs": 77.9,
            "accumNorm": 119.52,
            "thresholdP10": 83.26,
            "thresholdP20": 94.18
          },
          {
            "day": 37,
            "date": "12-08",
            "accumObs": 77.9,
            "accumNorm": 121.57,
            "thresholdP10": 84.62,
            "thresholdP20": 94.78
          },
          {
            "day": 38,
            "date": "12-09",
            "accumObs": 77.9,
            "accumNorm": 123.99,
            "thresholdP10": 83.76,
            "thresholdP20": 96.42
          },
          {
            "day": 39,
            "date": "12-10",
            "accumObs": 77.9,
            "accumNorm": 124.97,
            "thresholdP10": 87.54,
            "thresholdP20": 95.29
          },
          {
            "day": 40,
            "date": "12-11",
            "accumObs": 80.9,
            "accumNorm": 124.67,
            "thresholdP10": 88,
            "thresholdP20": 98.4
          },
          {
            "day": 41,
            "date": "12-12",
            "accumObs": 81.8,
            "accumNorm": 126.83,
            "thresholdP10": 89.01,
            "thresholdP20": 99.56
          },
          {
            "day": 42,
            "date": "12-13",
            "accumObs": 81.8,
            "accumNorm": 125.36,
            "thresholdP10": 94.12,
            "thresholdP20": 99.85
          },
          {
            "day": 43,
            "date": "12-14",
            "accumObs": 82.1,
            "accumNorm": 125.45,
            "thresholdP10": 96.72,
            "thresholdP20": 101.71
          },
          {
            "day": 44,
            "date": "12-15",
            "accumObs": 84,
            "accumNorm": 126.97,
            "thresholdP10": 99.14,
            "thresholdP20": 106.21
          },
          {
            "day": 45,
            "date": "12-16",
            "accumObs": 99.5,
            "accumNorm": 129.84,
            "thresholdP10": 98,
            "thresholdP20": 105.46
          },
          {
            "day": 46,
            "date": "12-17",
            "accumObs": 100.4,
            "accumNorm": 132.38,
            "thresholdP10": 99.13,
            "thresholdP20": 105.24
          },
          {
            "day": 47,
            "date": "12-18",
            "accumObs": 100.4,
            "accumNorm": 131.83,
            "thresholdP10": 101.81,
            "thresholdP20": 105.48
          },
          {
            "day": 48,
            "date": "12-19",
            "accumObs": 105.6,
            "accumNorm": 129.93,
            "thresholdP10": 101.15,
            "thresholdP20": 107.3
          },
          {
            "day": 49,
            "date": "12-20",
            "accumObs": 106.1,
            "accumNorm": 134.81,
            "thresholdP10": 105.62,
            "thresholdP20": 108.92
          },
          {
            "day": 50,
            "date": "12-21",
            "accumObs": 110.9,
            "accumNorm": 136.01,
            "thresholdP10": 106.23,
            "thresholdP20": 110.68
          },
          {
            "day": 51,
            "date": "12-22",
            "accumObs": 111.8,
            "accumNorm": 134.52,
            "thresholdP10": 105.88,
            "thresholdP20": 112.26
          },
          {
            "day": 52,
            "date": "12-23",
            "accumObs": 112,
            "accumNorm": 134.84,
            "thresholdP10": 105.73,
            "thresholdP20": 112.37
          },
          {
            "day": 53,
            "date": "12-24",
            "accumObs": 113.9,
            "accumNorm": 134.47,
            "thresholdP10": 107.5,
            "thresholdP20": 114.92
          },
          {
            "day": 54,
            "date": "12-25",
            "accumObs": 114.2,
            "accumNorm": 133.49,
            "thresholdP10": 104.71,
            "thresholdP20": 119.33
          },
          {
            "day": 55,
            "date": "12-26",
            "accumObs": 122.8,
            "accumNorm": 136.37,
            "thresholdP10": 104.67,
            "thresholdP20": 126.44
          },
          {
            "day": 56,
            "date": "12-27",
            "accumObs": 130.1,
            "accumNorm": 141.25,
            "thresholdP10": 111.06,
            "thresholdP20": 128.74
          },
          {
            "day": 57,
            "date": "12-28",
            "accumObs": 132.3,
            "accumNorm": 144.32,
            "thresholdP10": 115.9,
            "thresholdP20": 129.98
          },
          {
            "day": 58,
            "date": "12-29",
            "accumObs": 133.4,
            "accumNorm": 146.65,
            "thresholdP10": 117.52,
            "thresholdP20": 129.63
          },
          {
            "day": 59,
            "date": "12-30",
            "accumObs": 134.5,
            "accumNorm": 147.59,
            "thresholdP10": 117.64,
            "thresholdP20": 125.85
          },
          {
            "day": 60,
            "date": "12-31",
            "accumObs": 135.7,
            "accumNorm": 148.82,
            "thresholdP10": 118.43,
            "thresholdP20": 126.85
          }
        ]
      },
      "90": {
        "accumObs": 192.5,
        "accumNorm": 193,
        "anomalyPct": -0.3,
        "percentile": 49.3,
        "catId": "RANGO_NORMAL",
        "catLabel": "Rango Normal",
        "catColor": "#475569",
        "catBg": "#f1f5f9",
        "catBorder": "#cbd5e1",
        "sampleSize": 30,
        "confidence": "HISTORICO_SENAMHI_PISCO",
        "era5Contraste": {
          "sesgoVolumetricoPct": 91.4,
          "correlacionVentana": 0.936,
          "clasificacionDiscrepancia": "Moderada"
        },
        "chartData": [
          {
            "day": 1,
            "date": "10-03",
            "accumObs": 2.1,
            "accumNorm": 64.35,
            "thresholdP10": 27.99,
            "thresholdP20": 48.36
          },
          {
            "day": 2,
            "date": "10-04",
            "accumObs": 2.5,
            "accumNorm": 64.57,
            "thresholdP10": 28.17,
            "thresholdP20": 51.03
          },
          {
            "day": 3,
            "date": "10-05",
            "accumObs": 2.5,
            "accumNorm": 65.06,
            "thresholdP10": 27.25,
            "thresholdP20": 47.34
          },
          {
            "day": 4,
            "date": "10-06",
            "accumObs": 2.9,
            "accumNorm": 64.74,
            "thresholdP10": 26.6,
            "thresholdP20": 47.81
          },
          {
            "day": 5,
            "date": "10-07",
            "accumObs": 5.4,
            "accumNorm": 70.01,
            "thresholdP10": 28.39,
            "thresholdP20": 47.97
          },
          {
            "day": 6,
            "date": "10-08",
            "accumObs": 6.8,
            "accumNorm": 70.51,
            "thresholdP10": 29.68,
            "thresholdP20": 48.49
          },
          {
            "day": 7,
            "date": "10-09",
            "accumObs": 8.2,
            "accumNorm": 70.54,
            "thresholdP10": 29.68,
            "thresholdP20": 49.31
          },
          {
            "day": 8,
            "date": "10-10",
            "accumObs": 12.7,
            "accumNorm": 71.96,
            "thresholdP10": 30.35,
            "thresholdP20": 48.96
          },
          {
            "day": 9,
            "date": "10-11",
            "accumObs": 13.8,
            "accumNorm": 75.39,
            "thresholdP10": 30.44,
            "thresholdP20": 51.06
          },
          {
            "day": 10,
            "date": "10-12",
            "accumObs": 15.2,
            "accumNorm": 75.98,
            "thresholdP10": 30.22,
            "thresholdP20": 51.8
          },
          {
            "day": 11,
            "date": "10-13",
            "accumObs": 15.8,
            "accumNorm": 76.83,
            "thresholdP10": 31.31,
            "thresholdP20": 53.66
          },
          {
            "day": 12,
            "date": "10-14",
            "accumObs": 18.8,
            "accumNorm": 78.23,
            "thresholdP10": 34.16,
            "thresholdP20": 54.04
          },
          {
            "day": 13,
            "date": "10-15",
            "accumObs": 20.5,
            "accumNorm": 81.48,
            "thresholdP10": 34.95,
            "thresholdP20": 55.88
          },
          {
            "day": 14,
            "date": "10-16",
            "accumObs": 22.7,
            "accumNorm": 82.23,
            "thresholdP10": 35.66,
            "thresholdP20": 58.75
          },
          {
            "day": 15,
            "date": "10-17",
            "accumObs": 26,
            "accumNorm": 82.21,
            "thresholdP10": 37.33,
            "thresholdP20": 61.97
          },
          {
            "day": 16,
            "date": "10-18",
            "accumObs": 32.5,
            "accumNorm": 83.08,
            "thresholdP10": 40.88,
            "thresholdP20": 63.74
          },
          {
            "day": 17,
            "date": "10-19",
            "accumObs": 39.6,
            "accumNorm": 83.98,
            "thresholdP10": 40.9,
            "thresholdP20": 63.83
          },
          {
            "day": 18,
            "date": "10-20",
            "accumObs": 40.4,
            "accumNorm": 86.15,
            "thresholdP10": 45.77,
            "thresholdP20": 64.66
          },
          {
            "day": 19,
            "date": "10-21",
            "accumObs": 41.1,
            "accumNorm": 86.62,
            "thresholdP10": 47.2,
            "thresholdP20": 64.61
          },
          {
            "day": 20,
            "date": "10-22",
            "accumObs": 41.2,
            "accumNorm": 86.45,
            "thresholdP10": 48.75,
            "thresholdP20": 64.28
          },
          {
            "day": 21,
            "date": "10-23",
            "accumObs": 42,
            "accumNorm": 90.29,
            "thresholdP10": 49.93,
            "thresholdP20": 63.92
          },
          {
            "day": 22,
            "date": "10-24",
            "accumObs": 45.8,
            "accumNorm": 90.48,
            "thresholdP10": 51.6,
            "thresholdP20": 63.98
          },
          {
            "day": 23,
            "date": "10-25",
            "accumObs": 46.2,
            "accumNorm": 91.45,
            "thresholdP10": 51.66,
            "thresholdP20": 64.91
          },
          {
            "day": 24,
            "date": "10-26",
            "accumObs": 49.6,
            "accumNorm": 93.82,
            "thresholdP10": 55.36,
            "thresholdP20": 71.23
          },
          {
            "day": 25,
            "date": "10-27",
            "accumObs": 49.6,
            "accumNorm": 94.28,
            "thresholdP10": 58.58,
            "thresholdP20": 74.65
          },
          {
            "day": 26,
            "date": "10-28",
            "accumObs": 55,
            "accumNorm": 95.14,
            "thresholdP10": 61.38,
            "thresholdP20": 76.63
          },
          {
            "day": 27,
            "date": "10-29",
            "accumObs": 55.8,
            "accumNorm": 96.47,
            "thresholdP10": 63.09,
            "thresholdP20": 77.79
          },
          {
            "day": 28,
            "date": "10-30",
            "accumObs": 56.5,
            "accumNorm": 98.44,
            "thresholdP10": 67.54,
            "thresholdP20": 76.62
          },
          {
            "day": 29,
            "date": "10-31",
            "accumObs": 56.8,
            "accumNorm": 98.58,
            "thresholdP10": 68.56,
            "thresholdP20": 77.16
          },
          {
            "day": 30,
            "date": "11-01",
            "accumObs": 56.8,
            "accumNorm": 98.74,
            "thresholdP10": 68.93,
            "thresholdP20": 76.86
          },
          {
            "day": 31,
            "date": "11-02",
            "accumObs": 57,
            "accumNorm": 99.76,
            "thresholdP10": 71.68,
            "thresholdP20": 75.38
          },
          {
            "day": 32,
            "date": "11-03",
            "accumObs": 59.7,
            "accumNorm": 103.38,
            "thresholdP10": 72.21,
            "thresholdP20": 76.55
          },
          {
            "day": 33,
            "date": "11-04",
            "accumObs": 61.1,
            "accumNorm": 104.32,
            "thresholdP10": 72.2,
            "thresholdP20": 81.61
          },
          {
            "day": 34,
            "date": "11-05",
            "accumObs": 61.1,
            "accumNorm": 103.68,
            "thresholdP10": 72.3,
            "thresholdP20": 82.32
          },
          {
            "day": 35,
            "date": "11-06",
            "accumObs": 62.5,
            "accumNorm": 105.81,
            "thresholdP10": 72.6,
            "thresholdP20": 84.55
          },
          {
            "day": 36,
            "date": "11-07",
            "accumObs": 68.6,
            "accumNorm": 106.79,
            "thresholdP10": 74.44,
            "thresholdP20": 82.96
          },
          {
            "day": 37,
            "date": "11-08",
            "accumObs": 75,
            "accumNorm": 106.59,
            "thresholdP10": 74.5,
            "thresholdP20": 85.15
          },
          {
            "day": 38,
            "date": "11-09",
            "accumObs": 79.6,
            "accumNorm": 106.84,
            "thresholdP10": 75.44,
            "thresholdP20": 86.05
          },
          {
            "day": 39,
            "date": "11-10",
            "accumObs": 80.3,
            "accumNorm": 113.42,
            "thresholdP10": 75.68,
            "thresholdP20": 86.6
          },
          {
            "day": 40,
            "date": "11-11",
            "accumObs": 82,
            "accumNorm": 113.94,
            "thresholdP10": 75.76,
            "thresholdP20": 87.89
          },
          {
            "day": 41,
            "date": "11-12",
            "accumObs": 84,
            "accumNorm": 115.03,
            "thresholdP10": 75.8,
            "thresholdP20": 92.15
          },
          {
            "day": 42,
            "date": "11-13",
            "accumObs": 87.8,
            "accumNorm": 116.93,
            "thresholdP10": 75.93,
            "thresholdP20": 94.03
          },
          {
            "day": 43,
            "date": "11-14",
            "accumObs": 91,
            "accumNorm": 123.03,
            "thresholdP10": 76.07,
            "thresholdP20": 97.97
          },
          {
            "day": 44,
            "date": "11-15",
            "accumObs": 92.4,
            "accumNorm": 128.54,
            "thresholdP10": 76.21,
            "thresholdP20": 99.26
          },
          {
            "day": 45,
            "date": "11-16",
            "accumObs": 93,
            "accumNorm": 131.57,
            "thresholdP10": 76.2,
            "thresholdP20": 100.93
          },
          {
            "day": 46,
            "date": "11-17",
            "accumObs": 94.3,
            "accumNorm": 131.34,
            "thresholdP10": 81.23,
            "thresholdP20": 103.2
          },
          {
            "day": 47,
            "date": "11-18",
            "accumObs": 94.3,
            "accumNorm": 127.03,
            "thresholdP10": 81.49,
            "thresholdP20": 102.44
          },
          {
            "day": 48,
            "date": "11-19",
            "accumObs": 94.8,
            "accumNorm": 132.64,
            "thresholdP10": 81.72,
            "thresholdP20": 102.81
          },
          {
            "day": 49,
            "date": "11-20",
            "accumObs": 94.8,
            "accumNorm": 133.98,
            "thresholdP10": 82.78,
            "thresholdP20": 106.87
          },
          {
            "day": 50,
            "date": "11-21",
            "accumObs": 94.8,
            "accumNorm": 138.91,
            "thresholdP10": 86.37,
            "thresholdP20": 107.86
          },
          {
            "day": 51,
            "date": "11-22",
            "accumObs": 101.7,
            "accumNorm": 141.23,
            "thresholdP10": 86.95,
            "thresholdP20": 109.29
          },
          {
            "day": 52,
            "date": "11-23",
            "accumObs": 103.3,
            "accumNorm": 144.47,
            "thresholdP10": 87.11,
            "thresholdP20": 109.15
          },
          {
            "day": 53,
            "date": "11-24",
            "accumObs": 107,
            "accumNorm": 145.62,
            "thresholdP10": 87.38,
            "thresholdP20": 109.37
          },
          {
            "day": 54,
            "date": "11-25",
            "accumObs": 109.6,
            "accumNorm": 146.03,
            "thresholdP10": 85.14,
            "thresholdP20": 109.63
          },
          {
            "day": 55,
            "date": "11-26",
            "accumObs": 111.2,
            "accumNorm": 146.19,
            "thresholdP10": 89.53,
            "thresholdP20": 111.65
          },
          {
            "day": 56,
            "date": "11-27",
            "accumObs": 112.7,
            "accumNorm": 146.92,
            "thresholdP10": 96.16,
            "thresholdP20": 113.12
          },
          {
            "day": 57,
            "date": "11-28",
            "accumObs": 113.8,
            "accumNorm": 143.2,
            "thresholdP10": 98.47,
            "thresholdP20": 116.21
          },
          {
            "day": 58,
            "date": "11-29",
            "accumObs": 115.6,
            "accumNorm": 141.66,
            "thresholdP10": 98.75,
            "thresholdP20": 118.53
          },
          {
            "day": 59,
            "date": "11-30",
            "accumObs": 115.6,
            "accumNorm": 142.17,
            "thresholdP10": 100.21,
            "thresholdP20": 120.94
          },
          {
            "day": 60,
            "date": "12-01",
            "accumObs": 118,
            "accumNorm": 143.1,
            "thresholdP10": 105.24,
            "thresholdP20": 120.67
          },
          {
            "day": 61,
            "date": "12-02",
            "accumObs": 126.2,
            "accumNorm": 144.25,
            "thresholdP10": 107.92,
            "thresholdP20": 120.17
          },
          {
            "day": 62,
            "date": "12-03",
            "accumObs": 128,
            "accumNorm": 144.38,
            "thresholdP10": 110.03,
            "thresholdP20": 120.43
          },
          {
            "day": 63,
            "date": "12-04",
            "accumObs": 133.4,
            "accumNorm": 144.98,
            "thresholdP10": 113.97,
            "thresholdP20": 122.35
          },
          {
            "day": 64,
            "date": "12-05",
            "accumObs": 133.4,
            "accumNorm": 146.08,
            "thresholdP10": 115.14,
            "thresholdP20": 125.96
          },
          {
            "day": 65,
            "date": "12-06",
            "accumObs": 134.7,
            "accumNorm": 149.82,
            "thresholdP10": 115.61,
            "thresholdP20": 126.59
          },
          {
            "day": 66,
            "date": "12-07",
            "accumObs": 134.7,
            "accumNorm": 150.78,
            "thresholdP10": 115.72,
            "thresholdP20": 128.57
          },
          {
            "day": 67,
            "date": "12-08",
            "accumObs": 134.7,
            "accumNorm": 153.29,
            "thresholdP10": 116.23,
            "thresholdP20": 130.15
          },
          {
            "day": 68,
            "date": "12-09",
            "accumObs": 134.7,
            "accumNorm": 154.57,
            "thresholdP10": 116.57,
            "thresholdP20": 132.58
          },
          {
            "day": 69,
            "date": "12-10",
            "accumObs": 134.7,
            "accumNorm": 157.93,
            "thresholdP10": 116.66,
            "thresholdP20": 133.28
          },
          {
            "day": 70,
            "date": "12-11",
            "accumObs": 137.7,
            "accumNorm": 160.59,
            "thresholdP10": 116.93,
            "thresholdP20": 134.34
          },
          {
            "day": 71,
            "date": "12-12",
            "accumObs": 138.6,
            "accumNorm": 161.56,
            "thresholdP10": 117,
            "thresholdP20": 139.42
          },
          {
            "day": 72,
            "date": "12-13",
            "accumObs": 138.6,
            "accumNorm": 161.85,
            "thresholdP10": 116.98,
            "thresholdP20": 141
          },
          {
            "day": 73,
            "date": "12-14",
            "accumObs": 138.9,
            "accumNorm": 165.01,
            "thresholdP10": 117.2,
            "thresholdP20": 141.44
          },
          {
            "day": 74,
            "date": "12-15",
            "accumObs": 140.8,
            "accumNorm": 170.91,
            "thresholdP10": 118.94,
            "thresholdP20": 141.44
          },
          {
            "day": 75,
            "date": "12-16",
            "accumObs": 156.3,
            "accumNorm": 172.29,
            "thresholdP10": 118.12,
            "thresholdP20": 142.41
          },
          {
            "day": 76,
            "date": "12-17",
            "accumObs": 157.1,
            "accumNorm": 172.58,
            "thresholdP10": 118.85,
            "thresholdP20": 142.81
          },
          {
            "day": 77,
            "date": "12-18",
            "accumObs": 157.2,
            "accumNorm": 171.55,
            "thresholdP10": 119.23,
            "thresholdP20": 143.74
          },
          {
            "day": 78,
            "date": "12-19",
            "accumObs": 162.4,
            "accumNorm": 170.58,
            "thresholdP10": 119.83,
            "thresholdP20": 150.67
          },
          {
            "day": 79,
            "date": "12-20",
            "accumObs": 162.9,
            "accumNorm": 170.25,
            "thresholdP10": 121.29,
            "thresholdP20": 153.84
          },
          {
            "day": 80,
            "date": "12-21",
            "accumObs": 167.7,
            "accumNorm": 168.16,
            "thresholdP10": 127.7,
            "thresholdP20": 151.83
          },
          {
            "day": 81,
            "date": "12-22",
            "accumObs": 168.6,
            "accumNorm": 170.3,
            "thresholdP10": 132.07,
            "thresholdP20": 156.62
          },
          {
            "day": 82,
            "date": "12-23",
            "accumObs": 168.8,
            "accumNorm": 172.98,
            "thresholdP10": 133.37,
            "thresholdP20": 156.58
          },
          {
            "day": 83,
            "date": "12-24",
            "accumObs": 170.7,
            "accumNorm": 177.76,
            "thresholdP10": 140.36,
            "thresholdP20": 154.74
          },
          {
            "day": 84,
            "date": "12-25",
            "accumObs": 171,
            "accumNorm": 179.27,
            "thresholdP10": 143.59,
            "thresholdP20": 156.59
          },
          {
            "day": 85,
            "date": "12-26",
            "accumObs": 179.6,
            "accumNorm": 180.8,
            "thresholdP10": 145.99,
            "thresholdP20": 158.48
          },
          {
            "day": 86,
            "date": "12-27",
            "accumObs": 186.9,
            "accumNorm": 186.8,
            "thresholdP10": 146.92,
            "thresholdP20": 157.74
          },
          {
            "day": 87,
            "date": "12-28",
            "accumObs": 189.1,
            "accumNorm": 187.86,
            "thresholdP10": 148.03,
            "thresholdP20": 159.45
          },
          {
            "day": 88,
            "date": "12-29",
            "accumObs": 190.2,
            "accumNorm": 192.69,
            "thresholdP10": 154.56,
            "thresholdP20": 160.7
          },
          {
            "day": 89,
            "date": "12-30",
            "accumObs": 191.2,
            "accumNorm": 194.96,
            "thresholdP10": 156.52,
            "thresholdP20": 162.57
          },
          {
            "day": 90,
            "date": "12-31",
            "accumObs": 192.5,
            "accumNorm": 193.02,
            "thresholdP10": 159.29,
            "thresholdP20": 164.64
          }
        ]
      }
    }
  }
];

const METADATA_PILOTO = {
  "titulo": "Sequías",
  "subtitulo": "Monitoreo territorial del déficit de precipitación (Piloto Interno)",
  "etiqueta": "PILOTO HISTÓRICO PISCO",
  "cobertura": "15 localidades piloto (Puno y Cusco)",
  "fuente_historica": "SENAMHI PISCOp v3.0 (1991–2020)",
  "fuente_contraste": "ERA5 Reanalysis (Open-Meteo QA)",
  "periodo_referencia": "1991–2020 (Normal OMM de 30 años)",
  "fecha_corte": "2025-12-31",
  "fecha_referencia": "31 de diciembre de 2025 (Cierre de Campaña Histórica)",
  "algoritmo_percentil": "Hyndman & Fan Type 7 continuo",
  "estado": "Piloto Interno Histórico (Sin alertas operativas ni inferencia 2026)",
  "disclaimer": "Indicador climatológico histórico basado en la grilla oficial SENAMHI PISCOp v3.0. No constituye alerta operativa ni dictamen de siniestro agronómico.",
  "nota_bisiesta": "El día 29 de febrero cuenta con N=8 observaciones históricas (años bisiestos) y porta la bandera BAJA_MUESTRA_N8."
};

export { DEPT_PATHS, CATEGORIES, LOCALITIES_DEMO, METADATA_PILOTO };
