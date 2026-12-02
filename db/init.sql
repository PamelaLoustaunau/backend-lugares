CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS lugares (
  id VARCHAR(20) PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  imagen_src VARCHAR(255) NOT NULL,
  imagen_alt TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lon DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS favoritos_usuario (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  lugar_id VARCHAR(20) NOT NULL REFERENCES lugares(id) ON DELETE CASCADE,
  PRIMARY KEY (usuario_id, lugar_id)
);

INSERT INTO usuarios (nombre) VALUES
  ('Lucía'),
  ('Mateo'),
  ('Sofía')
ON CONFLICT DO NOTHING;

INSERT INTO lugares (id, titulo, imagen_src, imagen_alt, lat, lon) VALUES
  ('p1', 'Cascada del Bosque', 'forest-waterfall.jpg', 'Un bosque tranquilo con una cascada rodeada de vegetación.', 44.5588, -80.344),
  ('p2', 'Dunas del Desierto del Sahara', 'desert-dunes.jpg', 'Dunas doradas que se extienden hasta el horizonte en el desierto del Sahara.', 25.0, 0.0),
  ('p3', 'Cumbres del Himalaya', 'majestic-mountains.jpg', 'El atardecer detrás de los picos nevados de majestuosas montañas.', 27.9881, 86.925),
  ('p4', 'Playa del Caribe', 'caribbean-beach.jpg', 'Arena blanca y aguas turquesas de una playa caribeña.', 18.2208, -66.5901),
  ('p5', 'Ruinas de la Antigua Grecia', 'ruins.jpg', 'Ruinas históricas que se alzan bajo el cielo griego.', 37.9715, 23.7257),
  ('p6', 'Copa de la Selva Amazónica', 'rainforest.jpg', 'Frondoso dosel de la selva amazónica lleno de vida.', -3.4653, -62.2159),
  ('p7', 'Auroras Boreales', 'northern-lights.jpg', 'Deslumbrante despliegue de auroras boreales en un cielo estrellado.', 64.9631, -19.0208),
  ('p8', 'Templo Japonés', 'japanese-temple.jpg', 'Antiguo templo japonés rodeado de follaje otoñal.', 34.9949, 135.785),
  ('p9', 'Gran Barrera de Coral', 'great-barrier-reef.jpg', 'Vibrantes formaciones de coral de la Gran Barrera bajo el agua.', -18.2871, 147.6992),
  ('p10', 'Calles de París', 'parisian-streets.jpg', 'Encantadoras calles de París con edificios históricos y cafés.', 48.8566, 2.3522),
  ('p11', 'Gran Cañón', 'grand-canyon.jpg', 'Amplia vista de los profundos cañones y crestas del Gran Cañón.', 36.1069, -112.1129),
  ('p12', 'Canales de Venecia', 'venetian-canals.jpg', 'Aguas brillantes de los canales de Venecia mientras pasan góndolas al atardecer.', 45.4408, 12.3155),
  ('p13', 'Taj Mahal', 'taj-mahal.jpg', 'El icónico Taj Mahal reflejado en las aguas que lo rodean al amanecer.', 27.1751, 78.0421),
  ('p14', 'Remansos de Kerala', 'kerala-backwaters.jpg', 'Aguas tranquilas y vegetación exuberante en los remansos de Kerala.', 9.4981, 76.3388),
  ('p15', 'Sabana Africana', 'african-savanna.jpg', 'Animales salvajes recorriendo libremente los vastos paisajes de la sabana africana.', -2.153, 34.6857),
  ('p16', 'Cataratas Victoria', 'victoria-falls.jpg', 'La poderosa cascada de las cataratas Victoria, maravilla natural entre Zambia y Zimbabwe.', -17.9243, 25.8572),
  ('p17', 'Machu Picchu', 'machu-picchu.jpg', 'La histórica ciudadela inca de Machu Picchu iluminada por el sol de la mañana.', -13.1631, -72.545),
  ('p18', 'Río Amazonas', 'amazon-river.jpg', 'Navegando las aguas del río Amazonas, rodeado de selva densa.', -3.4653, -58.38)
ON CONFLICT DO NOTHING;

INSERT INTO favoritos_usuario (usuario_id, lugar_id) VALUES
  (1, 'p1'),
  (1, 'p17'),
  (2, 'p3'),
  (2, 'p11'),
  (3, 'p7'),
  (3, 'p10')
ON CONFLICT DO NOTHING;