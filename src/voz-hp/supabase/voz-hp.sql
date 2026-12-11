-- =====================================================================
-- VOZ HP — Encuesta de ambiente y clima laboral (instrumento rev1)
--
-- Va en el MISMO proyecto de Supabase que Port Quest y Terminal Rally
-- (ifkkmlzjtdjkqmekticb) y sigue sus reglas: la clave publishable viaja en el
-- JavaScript del sitio, así que la defensa vive aquí, en la base de datos.
--
-- LA DIFERENCIA CON LOS JUEGOS ES LA QUE MANDA EN TODO ESTE ARCHIVO: un
-- marcador se publica; estas respuestas NO. Son anónimas y hablan de riesgo
-- psicosocial (NOM-035), así que el navegador solo puede INSERTAR. No hay
-- política de SELECT, UPDATE ni DELETE para `anon`: nadie con la clave pública
-- puede leer, cambiar ni borrar una sola respuesta. Se leen desde el panel de
-- Supabase o con la clave de servicio, nunca desde el sitio.
--
-- ANONIMATO DESDE EL ESQUEMA:
--   · No se guarda hora, solo la FECHA (`fecha date`). Una hora exacta, cruzada
--     con área y turno, basta para saber quién contestó en un equipo chico.
--   · No hay nombre, correo, número de empleado ni IP. Los datos de
--     clasificación son rangos amplios y todos son opcionales.
--   · Al reportar: ningún grupo con menos de 8 respuestas (instrumento, sección 6).
--
-- Se pega entero en el editor SQL de Supabase y CREA desde cero. Para cambiar
-- una tabla que ya existe, `alter`: `create table if not exists` sobre una tabla
-- existente no hace nada (ver la nota de marcadores.sql).
-- =====================================================================


-- ---------------------------------------------------------------------
-- CATÁLOGO DE REACTIVOS — los 112 del instrumento rev1, tal cual vienen en
-- reactivos.json. No lo lee el sitio (lleva sus preguntas dentro); es para
-- analizar: dominio, escala, polaridad y en qué condición aparece cada uno.
--
-- polaridad (solo A y B, sección 3 del instrumento): '+' = responder «Siempre»
-- indica MÁS riesgo; '−' = «Siempre» indica MENOS riesgo.
-- invertido (solo C): C37, marcado (R) en el instrumento. En el resto de C
-- «Totalmente de acuerdo» es la respuesta favorable.
-- ---------------------------------------------------------------------
create table if not exists public.voz_reactivos (
  id         text primary key,
  modulo     char(1)  not null check (modulo in ('A','B','C','D')),
  dominio    text,
  escala     text     not null check (escala in ('frecuencia','acuerdo','0-10','abierta')),
  polaridad  text     check (polaridad in ('+','−')),
  invertido  boolean  not null default false,
  condicion  text     check (condicion in ('cargo','clientes')),
  orden      smallint not null unique,
  texto      text     not null
);

insert into public.voz_reactivos (id, modulo, dominio, escala, polaridad, condicion, orden, texto) values
  ('A1', 'A', 'Condiciones en el ambiente', 'frecuencia', '−', null, 1, 'Mi espacio de trabajo tiene iluminación, temperatura y ruido que me permiten trabajar con comodidad.'),
  ('A2', 'A', 'Condiciones en el ambiente', 'frecuencia', '−', null, 2, 'Cuento con equipo, mobiliario y herramientas en buen estado para hacer mi trabajo.'),
  ('A3', 'A', 'Condiciones en el ambiente', 'frecuencia', '+', null, 3, 'En mi trabajo estoy expuesto(a) a situaciones que ponen en riesgo mi integridad física.'),
  ('A4', 'A', 'Condiciones en el ambiente', 'frecuencia', '−', null, 4, 'Las instalaciones (baños, comedor, áreas comunes) están limpias y en buenas condiciones.'),
  ('A5', 'A', 'Condiciones en el ambiente', 'frecuencia', '−', null, 5, 'Conozco y puedo aplicar las medidas de seguridad de mi puesto (equipo de protección, rutas de evacuación, protocolos).'),
  ('A6', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 6, 'Tengo más trabajo del que puedo terminar dentro de mi horario.'),
  ('A7', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 7, 'Debo trabajar con prisa o a un ritmo acelerado para cumplir con lo que se me pide.'),
  ('A8', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 8, 'Mi trabajo me exige estar atento(a) a muchos detalles al mismo tiempo.'),
  ('A9', 'A', 'Carga de trabajo', 'frecuencia', '−', null, 9, 'Los plazos que me dan para entregar mi trabajo son realistas.'),
  ('A10', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 10, 'Mis decisiones o errores pueden tener consecuencias graves para la empresa o para otras personas.'),
  ('A11', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 11, 'Recibo instrucciones o prioridades que se contradicen entre sí.'),
  ('A12', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 12, 'Se me pide hacer cosas que van en contra de mis principios o de lo que considero correcto.'),
  ('A13', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 13, 'Mi trabajo me exige lidiar con emociones intensas de otras personas (enojo, quejas, sufrimiento).'),
  ('A14', 'A', 'Carga de trabajo', 'frecuencia', '+', null, 14, 'Termino mi jornada con agotamiento emocional por causa del trabajo.'),
  ('A15', 'A', 'Carga de trabajo', 'frecuencia', '−', null, 15, 'Tengo tiempo suficiente para hacer mis tareas con la calidad que quiero.'),
  ('A16', 'A', 'Falta de control', 'frecuencia', '−', null, 16, 'Puedo decidir cómo organizar mi trabajo del día.'),
  ('A17', 'A', 'Falta de control', 'frecuencia', '−', null, 17, 'Puedo influir en el orden y el ritmo con que hago mis tareas.'),
  ('A18', 'A', 'Falta de control', 'frecuencia', '−', null, 18, 'Me consultan antes de hacer cambios que afectan mi trabajo.'),
  ('A19', 'A', 'Falta de control', 'frecuencia', '−', null, 19, 'Cuando hay cambios en mi área, me explican con anticipación qué cambia y por qué.'),
  ('A20', 'A', 'Falta de control', 'frecuencia', '−', null, 20, 'Mi trabajo me permite aprender y desarrollar nuevas habilidades.'),
  ('A21', 'A', 'Falta de control', 'frecuencia', '−', null, 21, 'Veo posibilidades reales de crecer o ascender en HP.'),
  ('A22', 'A', 'Falta de control', 'frecuencia', '−', null, 22, 'Recibo la capacitación que necesito para hacer bien mi trabajo.'),
  ('A23', 'A', 'Falta de control', 'frecuencia', '−', null, 23, 'Puedo aportar ideas sobre cómo mejorar mi trabajo y son escuchadas.'),
  ('A24', 'A', 'Jornada de trabajo', 'frecuencia', '+', null, 24, 'Trabajo más horas de las que establece mi jornada.'),
  ('A25', 'A', 'Jornada de trabajo', 'frecuencia', '+', null, 25, 'Me piden quedarme o conectarme fuera de mi horario.'),
  ('A26', 'A', 'Jornada de trabajo', 'frecuencia', '−', null, 26, 'Puedo tomar mis descansos y pausas durante la jornada.'),
  ('A27', 'A', 'Jornada de trabajo', 'frecuencia', '−', null, 27, 'Puedo disfrutar mis días de descanso y vacaciones sin que me contacten por trabajo.'),
  ('A28', 'A', 'Jornada de trabajo', 'frecuencia', '−', null, 28, 'Me avisan con suficiente anticipación mis turnos, rotaciones o cambios de horario.'),
  ('A29', 'A', 'Interferencia trabajo-familia', 'frecuencia', '+', null, 29, 'Mi horario de trabajo me dificulta atender a mi familia o mis asuntos personales.'),
  ('A30', 'A', 'Interferencia trabajo-familia', 'frecuencia', '+', null, 30, 'Pienso en el trabajo cuando estoy en casa y me cuesta desconectarme.'),
  ('A31', 'A', 'Interferencia trabajo-familia', 'frecuencia', '+', null, 31, 'Mi familia o mis amistades me reclaman por el tiempo que dedico al trabajo.'),
  ('A32', 'A', 'Interferencia trabajo-familia', 'frecuencia', '+', null, 32, 'Mis responsabilidades personales o de cuidado me dificultan cumplir con mi trabajo.'),
  ('A33', 'A', 'Interferencia trabajo-familia', 'frecuencia', '−', null, 33, 'Cuando necesito un permiso por una razón personal importante, me lo conceden.'),
  ('A34', 'A', 'Liderazgo', 'frecuencia', '−', null, 34, 'Mi jefe(a) me deja claro qué se espera de mí y cuáles son mis funciones.'),
  ('A35', 'A', 'Liderazgo', 'frecuencia', '−', null, 35, 'Mi jefe(a) me trata con respeto y dignidad.'),
  ('A36', 'A', 'Liderazgo', 'frecuencia', '−', null, 36, 'Mi jefe(a) me apoya cuando tengo un problema en el trabajo.'),
  ('A37', 'A', 'Liderazgo', 'frecuencia', '−', null, 37, 'Mi jefe(a) reparte el trabajo de forma justa entre el equipo.'),
  ('A38', 'A', 'Relaciones en el trabajo', 'frecuencia', '−', null, 38, 'Mis compañeros(as) colaboran conmigo cuando lo necesito.'),
  ('A39', 'A', 'Relaciones en el trabajo', 'frecuencia', '+', null, 39, 'En mi equipo hay conflictos que afectan nuestro trabajo.'),
  ('A40', 'A', 'Relaciones en el trabajo', 'frecuencia', '+', null, 40, 'Me siento excluido(a) o aislado(a) por mis compañeros(as).'),
  ('A41', 'A', 'Violencia laboral', 'frecuencia', '+', null, 41, 'En los últimos 12 meses me han gritado, humillado, ridiculizado o descalificado en mi trabajo.'),
  ('A42', 'A', 'Violencia laboral', 'frecuencia', '+', null, 42, 'He sido víctima de acoso u hostigamiento (sexual o de otro tipo) en mi trabajo.'),
  ('A43', 'A', 'Violencia laboral', 'frecuencia', '+', null, 43, 'Me han amenazado o presionado de forma indebida (por ejemplo, con perder el empleo o el horario).'),
  ('A44', 'A', 'Violencia laboral', 'frecuencia', '+', null, 44, 'He presenciado actos de violencia o maltrato hacia otras personas en mi centro de trabajo.'),
  ('AS1', 'A', 'Relaciones en el trabajo', 'frecuencia', '+', 'cargo', 45, 'Me cuesta lograr que mi equipo cumpla con sus tareas en tiempo y forma.'),
  ('AS2', 'A', 'Relaciones en el trabajo', 'frecuencia', '−', 'cargo', 46, 'Las personas que superviso respetan mi autoridad.'),
  ('AS3', 'A', 'Relaciones en el trabajo', 'frecuencia', '+', 'cargo', 47, 'Tengo que resolver conflictos entre mi equipo sin el apoyo que necesito.'),
  ('AS4', 'A', 'Carga de trabajo', 'frecuencia', '+', 'cargo', 48, 'Me siento sobrecargado(a) por las responsabilidades de coordinar a otras personas.'),
  ('AC1', 'A', 'Carga de trabajo', 'frecuencia', '+', 'clientes', 49, 'Atiendo a personas que me tratan con agresividad o falta de respeto.'),
  ('AC2', 'A', 'Carga de trabajo', 'frecuencia', '+', 'clientes', 50, 'Debo ocultar lo que siento para atender bien a clientes o usuarios.'),
  ('AC3', 'A', 'Carga de trabajo', 'frecuencia', '+', 'clientes', 51, 'Atiendo a personas en situaciones de sufrimiento, enfermedad o pérdida.'),
  ('AC4', 'A', 'Violencia laboral', 'frecuencia', '−', 'clientes', 52, 'Cuando un cliente o usuario me agrede, cuento con respaldo de HP.'),
  ('B1', 'B', 'Reconocimiento del desempeño', 'frecuencia', '−', null, 53, 'Me explican con claridad cómo se evalúa mi desempeño.'),
  ('B2', 'B', 'Reconocimiento del desempeño', 'frecuencia', '−', null, 54, 'Recibo retroalimentación oportuna sobre mi trabajo.'),
  ('B3', 'B', 'Reconocimiento del desempeño', 'frecuencia', '−', null, 55, 'Cuando hago bien mi trabajo, me lo reconocen.'),
  ('B4', 'B', 'Reconocimiento del desempeño', 'frecuencia', '−', null, 56, 'Mi sueldo y mis prestaciones son justos para mi trabajo y mis responsabilidades.'),
  ('B5', 'B', 'Reconocimiento del desempeño', 'frecuencia', '−', null, 57, 'Los reconocimientos y ascensos se otorgan con criterios claros y parejos.'),
  ('B6', 'B', 'Reconocimiento del desempeño', 'frecuencia', '−', null, 58, 'Mi esfuerzo se valora aunque el resultado no siempre sea el esperado.'),
  ('B7', 'B', 'Pertenencia e inestabilidad', 'frecuencia', '−', null, 59, 'Me siento parte de HP.'),
  ('B8', 'B', 'Pertenencia e inestabilidad', 'frecuencia', '−', null, 60, 'Me siento orgulloso(a) de trabajar en HP.'),
  ('B9', 'B', 'Pertenencia e inestabilidad', 'frecuencia', '−', null, 61, 'Siento que mi trabajo contribuye a los objetivos de HP.'),
  ('B10', 'B', 'Pertenencia e inestabilidad', 'frecuencia', '+', null, 62, 'Temo perder mi empleo en los próximos meses.'),
  ('B11', 'B', 'Pertenencia e inestabilidad', 'frecuencia', '−', null, 63, 'Mi tipo de contratación me da seguridad para planear mi futuro.'),
  ('B12', 'B', 'Pertenencia e inestabilidad', 'frecuencia', '+', null, 64, 'Me preocupa que mis condiciones de trabajo empeoren sin previo aviso.'),
  ('C1', 'C', 'Comunicación y transparencia', 'acuerdo', null, null, 65, 'Recibo a tiempo la información que necesito para trabajar.'),
  ('C2', 'C', 'Comunicación y transparencia', 'acuerdo', null, null, 66, 'Entiendo los objetivos y prioridades de mi área.'),
  ('C3', 'C', 'Comunicación y transparencia', 'acuerdo', null, null, 67, 'Mi jefe inmediato comunica con claridad hacia dónde va la organización.'),
  ('C4', 'C', 'Comunicación y transparencia', 'acuerdo', null, null, 68, 'Puedo expresar mi opinión aunque difiera de la de mi jefe(a).'),
  ('C5', 'C', 'Comunicación y transparencia', 'acuerdo', null, null, 69, 'Existen canales para plantear dudas, quejas o sugerencias, y funcionan.'),
  ('C6', 'C', 'Trabajo en equipo', 'acuerdo', null, null, 70, 'En mi área trabajamos con un objetivo común.'),
  ('C7', 'C', 'Trabajo en equipo', 'acuerdo', null, null, 71, 'En mi unidad de negocio, las distintas áreas colaboran entre sí sin fricciones.'),
  ('C8', 'C', 'Trabajo en equipo', 'acuerdo', null, null, 72, 'En mi equipo se comparte el conocimiento y la información.'),
  ('C9', 'C', 'Trabajo en equipo', 'acuerdo', null, null, 73, 'Los conflictos en mi equipo se resuelven de manera constructiva.'),
  ('C10', 'C', 'Confianza y liderazgo directivo', 'acuerdo', null, null, 74, 'Confío en las decisiones de la alta dirección.'),
  ('C11', 'C', 'Confianza y liderazgo directivo', 'acuerdo', null, null, 75, 'Mi jefe inmediato cumple lo que promete.'),
  ('C12', 'C', 'Confianza y liderazgo directivo', 'acuerdo', null, null, 76, 'Los líderes de mi unidad de negocio predican con el ejemplo.'),
  ('C13', 'C', 'Confianza y liderazgo directivo', 'acuerdo', null, null, 77, 'Mi jefe(a) directo(a) genera confianza en el equipo.'),
  ('C14', 'C', 'Confianza y liderazgo directivo', 'acuerdo', null, null, 78, 'Las decisiones que me afectan se toman con criterios justos y transparentes.'),
  ('C15', 'C', 'Cultura, valores y ética', 'acuerdo', null, null, 79, 'Conozco los valores de HP.'),
  ('C16', 'C', 'Cultura, valores y ética', 'acuerdo', null, null, 80, 'En HP se actúa de acuerdo con sus valores.'),
  ('C17', 'C', 'Cultura, valores y ética', 'acuerdo', null, null, 81, 'Puedo reportar una conducta indebida sin temor a represalias.'),
  ('C18', 'C', 'Cultura, valores y ética', 'acuerdo', null, null, 82, 'Conozco el protocolo para atender violencia laboral, acoso y discriminación, y confío en él.'),
  ('C19', 'C', 'Cultura, valores y ética', 'acuerdo', null, null, 83, 'Las quejas por conductas indebidas se atienden con imparcialidad.'),
  ('C20', 'C', 'Diversidad, equidad e inclusión', 'acuerdo', null, null, 84, 'En HP se me trata con equidad, sin importar mi género, edad, origen, discapacidad, orientación sexual o creencias.'),
  ('C21', 'C', 'Diversidad, equidad e inclusión', 'acuerdo', null, null, 85, 'Mujeres y hombres tienen las mismas oportunidades de desarrollo en HP.'),
  ('C22', 'C', 'Diversidad, equidad e inclusión', 'acuerdo', null, null, 86, 'Mi opinión se toma en cuenta igual que la de cualquier otra persona de mi equipo.'),
  ('C23', 'C', 'Diversidad, equidad e inclusión', 'acuerdo', null, null, 87, 'Los espacios y herramientas de trabajo son accesibles para todas las personas.'),
  ('C24', 'C', 'Diversidad, equidad e inclusión', 'acuerdo', null, null, 88, 'Me siento seguro(a) de ser yo mismo(a) en mi trabajo.'),
  ('C25', 'C', 'Bienestar y salud', 'acuerdo', null, null, 89, 'HP se preocupa por mi bienestar físico y mental.'),
  ('C26', 'C', 'Bienestar y salud', 'acuerdo', null, null, 90, 'Conozco los programas de apoyo (salud, atención psicológica, orientación) que HP ofrece.'),
  ('C27', 'C', 'Bienestar y salud', 'acuerdo', null, null, 91, 'Puedo equilibrar mi vida laboral y mi vida personal.'),
  ('C28', 'C', 'Bienestar y salud', 'acuerdo', null, null, 92, 'Inicio mi semana de trabajo con energía y motivación.'),
  ('C29', 'C', 'Bienestar y salud', 'acuerdo', null, null, 93, 'Puedo pedir apoyo por una situación personal difícil sin que eso me perjudique.'),
  ('C30', 'C', 'Innovación y mejora continua', 'acuerdo', null, null, 94, 'Se me alienta a proponer nuevas formas de hacer las cosas.'),
  ('C31', 'C', 'Innovación y mejora continua', 'acuerdo', null, null, 95, 'En HP se aprende de los errores en lugar de buscar culpables.'),
  ('C32', 'C', 'Innovación y mejora continua', 'acuerdo', null, null, 96, 'Los procesos de mi área se revisan periódicamente para mejorarlos.'),
  ('C33', 'C', 'Innovación y mejora continua', 'acuerdo', null, null, 97, 'Cuento con las herramientas tecnológicas adecuadas para mi trabajo.'),
  ('C34', 'C', 'Compromiso y retención', 'acuerdo', null, null, 98, 'Estoy dispuesto(a) a hacer un esfuerzo extra por HP.'),
  ('C35', 'C', 'Compromiso y retención', 'acuerdo', null, null, 99, 'Veo mi futuro profesional en HP.'),
  ('C36', 'C', 'Compromiso y retención', 'acuerdo', null, null, 100, 'HP es un buen lugar para trabajar en comparación con otras empresas.'),
  ('C37', 'C', 'Compromiso y retención', 'acuerdo', null, null, 101, '(R) Con frecuencia pienso en buscar trabajo en otra empresa.'),
  ('C38', 'C', 'Procesos y recursos', 'acuerdo', null, null, 102, 'Los procesos de mi área están claros y documentados.'),
  ('C39', 'C', 'Procesos y recursos', 'acuerdo', null, null, 103, 'Hay personal suficiente en mi área para cumplir las metas.'),
  ('C40', 'C', 'Procesos y recursos', 'acuerdo', null, null, 104, 'Los trámites internos (permisos, compras, solicitudes) son ágiles.'),
  ('C41', 'C', 'Procesos y recursos', 'acuerdo', null, null, 105, 'Mi nómina y mis pagos se realizan de forma correcta y puntual.'),
  ('C42', 'C', 'Global', 'acuerdo', null, null, 106, 'En general, estoy satisfecho(a) con mi trabajo en HP.'),
  ('C43', 'C', 'Global', '0-10', null, null, 107, 'En una escala de 0 a 5, ¿qué tan probable es que recomiendes a HP como lugar de trabajo a un familiar o amigo?'),
  ('C44', 'C', 'Global', 'acuerdo', null, null, 108, 'Dentro de un año me veo trabajando en HP.'),
  ('D1', 'D', null, 'abierta', null, null, 109, '¿Qué es lo mejor de trabajar en HP?'),
  ('D2', 'D', null, 'abierta', null, null, 110, '¿Qué es lo primero que cambiarías para mejorar tu día a día en el trabajo?'),
  ('D3', 'D', null, 'abierta', null, null, 111, '¿Qué necesitas de tu jefe(a) inmediato(a) o de la Gerencia de área que hoy no recibes?'),
  ('D4', 'D', null, 'abierta', null, null, 112, '¿Hay algo más que quieras que sepamos? (No escribas nombres de personas.)')
on conflict (id) do nothing;

update public.voz_reactivos set invertido = true where id = 'C37';


-- ---------------------------------------------------------------------
-- CÓMO SE GUARDA CADA RESPUESTA (columna `respuestas`, un objeto JSON):
--
--   { "A1": 2, "A2": 5, …, "C43": 8 }
--
--   escala frecuencia: 1 Siempre · 2 Casi siempre · 3 Algunas veces ·
--                      4 Casi nunca · 5 Nunca · 0 No aplica
--   escala acuerdo:    1 Totalmente de acuerdo · 2 De acuerdo · 3 Ni de acuerdo
--                      ni en desacuerdo · 4 En desacuerdo · 5 Totalmente en
--                      desacuerdo · 0 No aplica
--   C43 (eNPS):        0 a 5 desde la rev2 (antes 0 a 10; el check acepta ambos)
--
-- Un reactivo que no se contestó NO aparece en el objeto: «no contestó» y «No
-- aplica» son cosas distintas y no se pueden confundir.
--
-- Se guarda la POSICIÓN de la opción, no un puntaje: la polaridad se aplica al
-- analizar (ver la vista de abajo), así un cambio de criterio no obliga a
-- reescribir datos.
-- ---------------------------------------------------------------------
create or replace function public.voz_respuestas_validas(r jsonb) returns boolean
  language sql immutable set search_path = public as $$
    select jsonb_typeof(r) = 'object'
       -- Una encuesta vacía no es una respuesta: al menos 10 reactivos contestados.
       and (select count(*) from jsonb_object_keys(r)) >= 10
       and not exists (
         select 1 from jsonb_each(r) e
         where not (
           (e.key ~ '^(A([1-9]|[1-3][0-9]|4[0-4])|AS[1-4]|AC[1-4]|B([1-9]|1[0-2])|C([1-9]|[1-3][0-9]|4[0-24]))$'
             and jsonb_typeof(e.value) = 'number'
             and (e.value)::text ~ '^[0-5]$')
           or
           (e.key = 'C43'
             and jsonb_typeof(e.value) = 'number'
             and (e.value)::text ~ '^([0-9]|10)$')
         )
       );
$$;

-- Las abiertas: D1 a D4, texto de hasta 2000 caracteres cada una.
create or replace function public.voz_abiertas_validas(r jsonb) returns boolean
  language sql immutable set search_path = public as $$
    select jsonb_typeof(r) = 'object'
       and not exists (
         select 1 from jsonb_each(r) e
         where not (e.key ~ '^D[1-4]$'
                    and jsonb_typeof(e.value) = 'string'
                    and length(e.value #>> '{}') between 1 and 2000)
       );
$$;


-- ---------------------------------------------------------------------
-- RESPUESTAS — una fila por encuesta enviada.
--
-- Las opciones de clasificación son las del formulario («Antes de empezar»).
-- `area` queda abierta mientras RH entrega la lista: cuando llegue, se cierra
-- con un `alter table … add constraint … check (area in (…))`.
-- ---------------------------------------------------------------------
create table if not exists public.voz_respuestas (
  id          uuid primary key default gen_random_uuid(),
  fecha       date not null default current_date,
  instrumento text not null default 'VOZ HP rev1',

  area        text,
  nivel       text,
  antiguedad  text,
  turno       text,
  contrato    text,
  edad        text,
  genero      text,
  cargo       boolean,
  clientes    boolean,

  respuestas  jsonb not null,
  abiertas    jsonb not null default '{}'::jsonb,

  constraint vr_instrumento check (instrumento = 'VOZ HP rev1'),
  constraint vr_area        check (area is null or area ~ '^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ,.()/-]{1,80}$'),
  constraint vr_nivel       check (nivel in ('Operativo','Administrativo','Supervisión o coordinación','Gerencia o dirección')),
  constraint vr_antiguedad  check (antiguedad in ('Menos de 1 año','1 a 3 años','4 a 9 años','10 años o más')),
  constraint vr_turno       check (turno in ('Matutino','Vespertino','Nocturno','Mixto o rotativo')),
  constraint vr_contrato    check (contrato in ('Por tiempo indeterminado','Por tiempo determinado u obra')),
  constraint vr_edad        check (edad in ('18–29','30–44','45–59','60 o más')),
  constraint vr_genero      check (genero in ('Mujer','Hombre','Otro','Prefiero no decirlo')),
  constraint vr_respuestas  check (public.voz_respuestas_validas(respuestas)),
  constraint vr_abiertas    check (public.voz_abiertas_validas(abiertas))
);

create index if not exists vr_fecha_idx on public.voz_respuestas (fecha);


-- ---------------------------------------------------------------------
-- FRENO DE CAUDAL Y FECHA DEL SERVIDOR
--
-- Los marcadores cuentan filas del último minuto por su `creado_en`. Aquí no se
-- puede: la tabla NO guarda hora, a propósito. Así que el ritmo se lleva en una
-- bitácora aparte, `private.voz_envios`, que solo anota el instante de cada
-- envío, SIN enlazarlo a la respuesta (no hay id que los una), y se vacía sola
-- pasada una hora. Treinta por minuto es más de lo que da una aplicación masiva
-- real (cada encuesta lleva unos 15 minutos) y mucho menos que un script.
--
-- El mismo disparador fija `fecha` con el reloj del servidor, ignore lo que
-- mande el navegador, y el instrumento por si alguien manda otro.
--
-- Es SECURITY DEFINER para escribir en `private` sin dar a `anon` ningún
-- permiso sobre esa tabla; `private` no lo publica PostgREST.
-- ---------------------------------------------------------------------
create schema if not exists private;

create table if not exists private.voz_envios (
  en timestamptz not null default now()
);

create or replace function private.voz_antes_de_insertar() returns trigger
  language plpgsql security definer set search_path = public, private as $$
begin
  delete from private.voz_envios where en < now() - interval '1 hour';
  if (select count(*) from private.voz_envios where en > now() - interval '1 minute') >= 30 then
    raise exception 'VOZ HP: demasiados envíos en el último minuto' using errcode = 'P0001';
  end if;
  insert into private.voz_envios default values;
  new.fecha := current_date;
  new.instrumento := 'VOZ HP rev1';
  return new;
end;
$$;

revoke all on function private.voz_antes_de_insertar() from public, anon, authenticated;

drop trigger if exists voz_antes_de_insertar on public.voz_respuestas;
create trigger voz_antes_de_insertar
  before insert on public.voz_respuestas
  for each row execute function private.voz_antes_de_insertar();


-- ---------------------------------------------------------------------
-- RLS Y PERMISOS
--
-- `anon` (el sitio) solo INSERTA. Sin SELECT: por eso el sitio manda
-- `Prefer: return=minimal`, que no pide la fila de vuelta.
--
-- Igual que en `resenas`, se revoca todo lo que los DEFAULT PRIVILEGES del
-- esquema `public` conceden solos (ver la nota de PERMISOS en marcadores.sql:
-- un `grant` de un verbo encima de un ALL no quita los demás).
-- ---------------------------------------------------------------------
alter table public.voz_reactivos  enable row level security;
alter table public.voz_respuestas enable row level security;

revoke all on public.voz_reactivos  from anon, authenticated;
revoke all on public.voz_respuestas from anon, authenticated;
grant insert on public.voz_respuestas to anon, authenticated;

drop policy if exists vr_insertar on public.voz_respuestas;
create policy vr_insertar on public.voz_respuestas
  for insert to anon, authenticated with check (true);

-- Las funciones de validación las evalúa la restricción con permisos de quien
-- inserta; son puras (solo miran el JSON) y no exponen nada.
grant execute on function public.voz_respuestas_validas(jsonb) to anon, authenticated;
grant execute on function public.voz_abiertas_validas(jsonb)   to anon, authenticated;


-- ---------------------------------------------------------------------
-- PARA ANALIZAR (solo desde el panel o con la clave de servicio)
--
-- Una fila por reactivo contestado, ya calificado como dice la sección 6 del
-- instrumento:
--   · riesgo (A y B): 0 a 4. En (+) Siempre = 4 … Nunca = 0; en (−) al revés.
--     Índice = suma de `riesgo` / (4 × reactivos contestados) × 100.
--   · clima (C): 1 a 5, donde 5 = Totalmente de acuerdo (C37 invertido).
--     % favorable = respuestas 4 o 5; neutral 3; desfavorable 1 o 2.
--   · enps (C43): 0 a 10. Promotores 9–10 menos detractores 0–6.
-- «No aplica» (valor 0) deja `riesgo` y `clima` en null: se excluye.
-- La vista no se concede a `anon`: nadie de fuera la puede leer.
-- ---------------------------------------------------------------------
create or replace view public.voz_respuestas_largo
  with (security_invoker = true) as
  select r.id as respuesta_id, r.fecha, r.area, r.nivel, r.antiguedad, r.turno,
         r.contrato, r.edad, r.genero, r.cargo, r.clientes,
         c.id as reactivo, c.modulo, c.dominio,
         (e.value)::int as valor,
         case when c.modulo in ('A','B') and (e.value)::int between 1 and 5 then
           case c.polaridad when '+' then 5 - (e.value)::int
                            when '−' then (e.value)::int - 1 end
         end as riesgo,
         case when c.escala = 'acuerdo' and (e.value)::int between 1 and 5 then
           case when c.invertido then (e.value)::int else 6 - (e.value)::int end
         end as clima,
         case when c.escala = '0-10' then (e.value)::int end as enps
  from public.voz_respuestas r
  cross join lateral jsonb_each(r.respuestas) e
  join public.voz_reactivos c on c.id = e.key;

revoke all on public.voz_respuestas_largo from anon, authenticated;


-- =====================================================================
-- ADMINISTRACIÓN (migración voz_hp_admin, 2026-12-08)
--
-- La página tiene un modo «Administración» (#admin) que entra con una cuenta
-- de Supabase Auth (correo y contraseña). Que alguien tenga cuenta NO basta:
-- solo lee respuestas una cuenta CONFIRMADA cuyo correo esté en
-- `private.voz_admins`. La lista vive en `private`, que PostgREST no publica,
-- así que solo se edita desde el panel o por SQL:
--
--   insert into private.voz_admins (email) values ('persona@hutchisonports.com.mx');
--
-- y la cuenta se crea en Authentication → Users → Add user (Auto Confirm).
-- =====================================================================
create table if not exists private.voz_admins (
  email text primary key check (email = lower(email))
);

create or replace function private.es_admin_voz() returns boolean
  language sql stable security definer set search_path = '' as $$
    select exists (
      select 1
      from auth.users u
      join private.voz_admins a on a.email = lower(u.email)
      where u.id = auth.uid() and u.email_confirmed_at is not null
    );
$$;
revoke all on function private.es_admin_voz() from public, anon;
grant execute on function private.es_admin_voz() to authenticated;

-- Para que la página distinga «no eres admin» de «aún no hay respuestas».
create or replace function public.voz_soy_admin() returns boolean
  language sql stable security invoker set search_path = '' as $$
    select private.es_admin_voz();
$$;
revoke all on function public.voz_soy_admin() from public, anon;
grant execute on function public.voz_soy_admin() to authenticated;

grant select on public.voz_respuestas, public.voz_reactivos, public.voz_respuestas_largo to authenticated;

drop policy if exists vr_admin_leer on public.voz_respuestas;
create policy vr_admin_leer on public.voz_respuestas
  for select to authenticated using ((select private.es_admin_voz()));

drop policy if exists vq_admin_leer on public.voz_reactivos;
create policy vq_admin_leer on public.voz_reactivos
  for select to authenticated using ((select private.es_admin_voz()));

-- ---------------------------------------------------------------------------------------------
-- Instrumento rev2 (2026-12-11): nueva redacción de C3, C7, C11 y C12, y C43 pasa a escala 0 a 5.
-- Para un proyecto donde el esquema ya estaba aplicado, basta con esto (los textos solo los usa
-- el panel de administración; el check de respuestas ya acepta 0 a 5 en C43):
-- update public.voz_reactivos set texto = 'Mi jefe inmediato comunica con claridad hacia dónde va la organización.' where id = 'C3';
-- update public.voz_reactivos set texto = 'En mi unidad de negocio, las distintas áreas colaboran entre sí sin fricciones.' where id = 'C7';
-- update public.voz_reactivos set texto = 'Mi jefe inmediato cumple lo que promete.' where id = 'C11';
-- update public.voz_reactivos set texto = 'Los líderes de mi unidad de negocio predican con el ejemplo.' where id = 'C12';
-- update public.voz_reactivos set texto = 'En una escala de 0 a 5, ¿qué tan probable es que recomiendes a HP como lugar de trabajo a un familiar o amigo?' where id = 'C43';
