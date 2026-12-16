import json, os, re, sqlite3, subprocess, time, html
from urllib.parse import urlencode

os.chdir(os.path.dirname(os.path.abspath(__file__)))
BUSCAR = {"luke":"Luke Skywalker cosplay","leia":"Princess Leia cosplay","han":"Han Solo cosplay",
 "vader":"Darth Vader costume","obiwan":"Obi-Wan Kenobi cosplay","yoda":"Yoda figure Star Wars",
 "r2":"R2-D2 robot","chewie":"Chewbacca cosplay","ahsoka":"Ahsoka Tano cosplay",
 "halcon":"Millennium Falcon","alax":"X-wing starfighter","destructor":"Star Destroyer LEGO|Imperial Star Destroyer|Stardestroyer",
 "tatooine":"Matmata Star Wars","hoth":"Finse glacier","endor":"Redwood National Park forest",
 "playera":"Category:T-shirts|Category:Black T-shirts","taza":"coffee mug","poster":"NASA space tourism poster"}

def abrir(url):
    # curl viene con Windows 10/11 y usa los certificados del sistema
    for espera in (30, 60, 0):
        time.sleep(4)  # pausa para no saturar Wikimedia
        r = subprocess.run(["curl", "-sSfL", "--max-time", "30", "-A",
            "SagaWikiEscolar/1.0 (proyecto academico)", url], capture_output=True)
        if r.returncode == 0:
            return r.stdout
        error = r.stderr.decode(errors="replace").strip()
        if "429" not in error or not espera:
            raise RuntimeError(error)
        print("Wikimedia pide esperar", espera, "segundos...")
        time.sleep(espera)

def limpiar(t):
    return html.unescape(re.sub("<[^>]+>", "", t)).strip()

xml = open("data/catalogo.xml", encoding="utf-8").read()
for ronda in range(1, 4):
    faltan = [i for i in BUSCAR if not os.path.exists(f"assets/{i}.jpg")]
    if not faltan:
        break
    if ronda > 1:
        print(f"Faltan {len(faltan)}. Reintento en 2 minutos (ronda {ronda} de 3)...")
        time.sleep(120)
    for ident, texto in BUSCAR.items():
        destino = f"assets/{ident}.jpg"
        if os.path.exists(destino):
            print("Ya existe:", destino); continue
        try:
            info = None
            # si la primera busqueda no da resultados, prueba con menos palabras
            for palabras in (texto.split("|") if "|" in texto else (texto, texto.rsplit(" ", 1)[0])):
                q = urlencode({"action":"query","format":"json","generator":"search","gsrsearch":palabras+" filetype:bitmap",
                    "gsrnamespace":6,"gsrlimit":10,"prop":"imageinfo","iiprop":"url|mime|extmetadata","iiurlwidth":960})
                if palabras.startswith("Category:"):  # sin usar el buscador
                    q = urlencode({"action":"query","format":"json","generator":"categorymembers","gcmtitle":palabras,
                        "gcmtype":"file","gcmlimit":50,"prop":"imageinfo","iiprop":"url|mime|extmetadata","iiurlwidth":960})
                resp = json.loads(abrir("https://commons.wikimedia.org/w/api.php?" + q))
                if "error" in resp:
                    raise RuntimeError(resp["error"].get("info"))
                paginas = resp.get("query", {}).get("pages", {})
                info = next((p["imageinfo"][0] for p in sorted(paginas.values(), key=lambda p: p.get("index", 0))
                             if p["imageinfo"][0]["mime"] == "image/jpeg"), None)
                if info:
                    break
            if not info:
                raise RuntimeError("sin resultados")
            foto = abrir(info["thumburl"])
            open(destino, "wb").write(foto)
            m = info.get("extmetadata", {})
            credito = "Foto: {}. Licencia: {}. Fuente: {}".format(
                limpiar(m.get("Artist", {}).get("value", "ver fuente")),
                limpiar(m.get("LicenseShortName", {}).get("value", "ver fuente")), info["descriptionurl"])
            xml = re.sub(rf'(id="{ident}">.*?)(<credito>.*?</credito>|<credito\s*/>)',
                lambda r: r[1] + "<credito>" + html.escape(credito, quote=False) + "</credito>", xml, flags=re.S)
            open("data/catalogo.xml", "w", encoding="utf-8").write(xml)
            if os.path.exists("database/wiki.db"):
                con = sqlite3.connect("database/wiki.db")
                with con:
                    con.execute("UPDATE registros SET credito=? WHERE id=?", (credito, ident))
                con.close()
            with open("assets/CREDITOS.txt", "a", encoding="utf-8") as f:
                f.write(f"{ident}: {credito}\n")
            print("Descargada:", ident)
        except Exception as e:
            print("No se pudo:", ident, getattr(e, "stderr", None) or e)
        time.sleep(1)
print("Faltan:", [i for i in BUSCAR if not os.path.exists(f"assets/{i}.jpg")])
print("Listo. Revisa las fotos en la carpeta assets.")
