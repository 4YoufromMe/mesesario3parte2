import json
from pathlib import Path

# ======================================
# GENERADOR AUTOMÁTICO LOVE VINYL 💗
# ======================================

BASE = Path(__file__).resolve().parent

CARPETA_MUSICA = BASE / "musica"
CARPETA_PORTADAS = BASE / "portadas"

ARCHIVO_SALIDA = BASE / "canciones.js"

FORMATOS_AUDIO = {
    ".mp3",
    ".wav",
    ".ogg",
    ".m4a",
    ".flac"
}

FORMATOS_IMAGEN = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
}

# Preparar carpetas
CARPETA_MUSICA.mkdir(exist_ok=True)
CARPETA_PORTADAS.mkdir(exist_ok=True)


def obtener_metadatos(archivo):

    titulo = archivo.stem
    artista = "Artista desconocido"

    # Intentar leer metadatos del audio
    try:
        from mutagen import File

        audio = File(str(archivo), easy=True)

        if audio is not None:

            if audio.get("title"):
                titulo = str(audio["title"][0])

            if audio.get("artist"):
                artista = str(audio["artist"][0])

    except (ImportError, Exception):
        pass

    # Si no hay metadatos, usar el nombre
    if artista == "Artista desconocido":

        if " - " in archivo.stem:

            partes = archivo.stem.split(" - ", 1)

            artista = partes[0]
            titulo = partes[1]

    return titulo, artista


def buscar_portada(archivo):

    for extension in FORMATOS_IMAGEN:

        candidata = (
            CARPETA_PORTADAS /
            (archivo.stem + extension)
        )

        if candidata.exists():

            return (
                "portadas/" +
                candidata.name
            )

    return "portadas/default.jpg"


def generar():

    canciones = []

    archivos = sorted(
        [
            archivo
            for archivo in CARPETA_MUSICA.iterdir()
            if archivo.is_file()
            and archivo.suffix.lower() in FORMATOS_AUDIO
        ],
        key=lambda archivo: archivo.name.lower()
    )

    for archivo in archivos:

        titulo, artista = obtener_metadatos(archivo)

        portada = buscar_portada(archivo)

        cancion = {

            "title": titulo,

            "artist": artista,

            "src": "musica/" + archivo.name,

            "cover": portada,

            "dedication": (
                "Una canción especial "
                "para ti, mi amor. 💗"
            )

        }

        canciones.append(cancion)

        print("🎵 Canción detectada:", titulo)
        print("🎤 Artista:", artista)
        print("--------------------------")

    contenido = (
        "// Canciones generadas automáticamente 💗\n"
        "const songs = "
        + json.dumps(
            canciones,
            ensure_ascii=False,
            indent=2
        )
        + ";\n"
    )

    ARCHIVO_SALIDA.write_text(
        contenido,
        encoding="utf-8"
    )

    print()
    print("💗 LOVE VINYL")
    print("Generación completada.")
    print("Canciones encontradas:", len(canciones))
    print("Archivo creado: canciones.js")


if __name__ == "__main__":
    generar()