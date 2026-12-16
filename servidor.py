import json, os, sqlite3, xml.etree.ElementTree as ET
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from urllib.parse import urlparse, parse_qs

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BD = os.path.join(RAIZ, "database", "wiki.db")
CAMPOS = ["id","nombre","categoria","anio","descripcion","relacionados","imagen","credito"]

def sql(consulta, datos=()):
    con = sqlite3.connect(BD)
    with con:
        filas = con.execute(consulta, datos).fetchall()
    con.close()
    return filas

def guardar(r):
    sql("INSERT OR REPLACE INTO registros VALUES (?,?,?,?,?,?,?,?)", [r.get(c, "") for c in CAMPOS])

def iniciar():
    nueva = not os.path.exists(BD)
    with open(os.path.join(RAIZ, "database", "schema.sql"), encoding="utf-8") as f:
        sql(f.read())
    if nueva:  # llena la base con el XML
        for n in ET.parse(os.path.join(RAIZ, "data", "catalogo.xml")).getroot():
            guardar({"id": n.get("id"), **{h.tag: h.text or "" for h in n}})

class Manejador(SimpleHTTPRequestHandler):
    def do_GET(self):
        ruta = urlparse(self.path).path
        if ruta == "/api/catalogo.xml":
            raiz = ET.Element("catalogo")
            for fila in sql("SELECT * FROM registros"):
                reg = ET.SubElement(raiz, "registro", id=fila[0])
                for campo, valor in zip(CAMPOS[1:], fila[1:]):
                    ET.SubElement(reg, campo).text = valor
            cuerpo = ET.tostring(raiz, encoding="utf-8", xml_declaration=True)
            self.send_response(200)
            self.send_header("Content-Type", "application/xml; charset=utf-8")
            self.end_headers()
            self.wfile.write(cuerpo)
        elif ruta.startswith(("/database", "/.")):
            self.send_error(403)
        else:
            super().do_GET()

    def responder(self, codigo):
        self.send_response(codigo)
        self.end_headers()

    def do_POST(self):
        if self.path != "/api/registros" or self.headers.get("Content-Type") != "application/json":
            return self.responder(400)
        try:
            r = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if not all(r.get(c) for c in CAMPOS[:5]):
                return self.responder(400)
            guardar(r)
        except (ValueError, AttributeError, sqlite3.Error):
            return self.responder(400)
        self.responder(204)

    def do_DELETE(self):
        u = urlparse(self.path)
        if u.path != "/api/registros":
            return self.responder(404)
        sql("DELETE FROM registros WHERE id=?", (parse_qs(u.query).get("id", [""])[0],))
        self.responder(204)

if __name__ == "__main__":
    iniciar()
    print("Abre http://localhost:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), partial(Manejador, directory=RAIZ)).serve_forever()
