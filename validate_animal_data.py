import json
from pathlib import Path

base = Path("data/animals")
index = json.loads((base / "species-index.json").read_text(encoding="utf-8"))
template = json.loads((base / "species-template.json").read_text(encoding="utf-8"))

def check_fields(required, actual, path=""):
    errors = []
    for key, value in required.items():
        field = f"{path}.{key}" if path else key
        if key not in actual:
            errors.append(f"Hiányzó mező: {field}")
        elif isinstance(value, dict) and isinstance(actual[key], dict):
            errors.extend(check_fields(value, actual[key], field))
    return errors

species = index["species"]
ids = [item["id"] for item in species]

print("Vadleső – állatadatbázis ellenőrzése")
print("------------------------------------")
print("Fajok a listában:", len(species))
print("Egyedi azonosítók:", len(set(ids)))

missing = []
invalid = []

for item in species:
    filename = base / item["profileFile"]

    if not filename.exists():
        missing.append(item["name"]["hu"])
        continue

    try:
        profile = json.loads(filename.read_text(encoding="utf-8"))
        errors = check_fields(template, profile)

        if profile.get("id") != item["id"]:
            errors.append("Az azonosító nem egyezik a fajlistával")

        if errors:
            invalid.append((item["name"]["hu"], errors))

    except Exception as error:
        invalid.append((item["name"]["hu"], [str(error)]))

print("Elkészült adatlapok:", len(species) - len(missing) - len(invalid))
print("Hiányzó adatlapok:", len(missing))
print("Hibás adatlapok:", len(invalid))

if missing:
    print("\nMég elkészítendő adatlapok:")
    for name in missing:
        print("-", name)

if invalid:
    print("\nHibás adatlapok részletei:")
    for name, errors in invalid:
        print("-", name)
        for error in errors:
            print("  ", error)

if len(ids) != len(set(ids)):
    print("\nHIBA: ismétlődő fajazonosító van a listában!")

if not missing and not invalid and len(ids) == len(set(ids)):
    print("\nMINDEN ELLENŐRZÉS SIKERES!")
else:
    print("\nAz adatbázis még nincs teljesen kész.")
