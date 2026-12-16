CREATE TABLE IF NOT EXISTS registros(
 id TEXT PRIMARY KEY, nombre TEXT NOT NULL, categoria TEXT NOT NULL, anio TEXT NOT NULL,
 descripcion TEXT NOT NULL, relacionados TEXT, imagen TEXT, credito TEXT);
