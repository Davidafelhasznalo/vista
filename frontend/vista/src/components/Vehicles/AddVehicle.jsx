import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GetCategories from "./GetCategories";
import GetParkingLots from "./GetParkingLots";
import GetParkingSpots from "./GetParkingSpots";
import CreateVehicle from "./CreateVehicle";

let kontenerDesign = "mx-auto my-6 w-full max-w-3xl rounded-lg bg-white/25 p-6 shadow-lg ring-1 ring-white/40 backdrop-blur-md";
let dobozDesign = "rounded-md bg-white p-6 shadow-sm";
let cimDesign = "mb-6 text-center text-xl font-bold text-gray-900";
let racsDesign = "grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2";
let mezoDesign = "flex flex-col text-sm text-gray-600";
let inputAlapDesign = "mt-1 h-10 w-full rounded-md border bg-white px-3 text-gray-900 focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:text-gray-400";
let inputDesign = `${inputAlapDesign} border-gray-300 focus:ring-gray-300`;
let inputHibaDesign = `${inputAlapDesign} border-red-400 focus:ring-red-200`;
let hibaSzovegDesign = "mt-1 min-h-[1rem] text-xs text-red-600";
let gombSorDesign = "mt-6 grid grid-cols-2 gap-3";
let megseGombDesign = "h-10 w-full rounded-md border border-gray-300 bg-gray-100 font-medium text-gray-700 transition duration-200 hover:bg-gray-200";
let mentesGombDesign = "h-10 w-full rounded-md bg-gray-800 font-medium text-white transition duration-200 hover:bg-gray-700 disabled:opacity-50";

const uzemanyagLista = ["dízel", "benzin", "elektromos"];
const beviteliTipus = { text: "text", date: "date", int: "number", float: "number" };
const mezok = [
    { mezonev: "rendszama",         cim: "Rendszám",                tipus: "text",      minHossz: 4, maxHossz: 15,  opcionalis: false, helykitolto: "pl. ABC-123" },
    { mezonev: "marka",             cim: "Márka",                   tipus: "text",      minHossz: 2, maxHossz: 50,  opcionalis: false, helykitolto: "pl. MERCEDES-BENZ" },
    { mezonev: "tipus",             cim: "Típus",                   tipus: "text",      minHossz: 1, maxHossz: 100, opcionalis: false, helykitolto: "pl. Atego 1218" },
    { mezonev: "jarmu_kat_id",      cim: "Jogosítvány kategória",   tipus: "int",       opcionalis: false },
    { mezonev: "aktiv",             cim: "Állapot",                 tipus: "bool",      opcionalis: false, alapertek: "true" },
    { mezonev: "uzemanyag_tipus",   cim: "Üzemanyag",               tipus: "text",      opcionalis: false },
    { mezonev: "futott_km",         cim: "Futott km",               tipus: "float",     minErtek: 0, opcionalis: false },
    { mezonev: "gyartas_idopont",   cim: "Gyártás időpontja",       tipus: "date",      opcionalis: false },
    { mezonev: "legut_szerviz",     cim: "Legutolsó szerviz",       tipus: "date",      opcionalis: false },
    { mezonev: "muszaki_lejarat",   cim: "Műszaki lejárat",         tipus: "date",      opcionalis: false },
    { mezonev: "terhelhetoseg",     cim: "Terhelhetőség",           tipus: "int",       minErtek: 0, opcionalis: false },
    { mezonev: "tankterfogat",      cim: "Tanktérfogat",            tipus: "int",       minErtek: 0, opcionalis: false },
    { mezonev: "sajat_tomeg",       cim: "Saját tömeg",             tipus: "int",       minErtek: 0, opcionalis: false },
    { mezonev: "alvazszam",         cim: "Alvázszám",               tipus: "text",      minHossz: 5, maxHossz: 15, opcionalis: false },
    { mezonev: "hengerurtartalom",  cim: "Hengerűrtartalom",        tipus: "int",       minErtek: 0, opcionalis: false },
    { mezonev: "max_teljesitmeny",  cim: "Max teljesítmény",        tipus: "int",       minErtek: 0, opcionalis: false },
    { mezonev: "parkolo_id",        cim: "Parkoló",                 tipus: "int",       opcionalis: true },
    { mezonev: "park_hely_id",      cim: "Parkolóhely",             tipus: "int",       opcionalis: true },
];

const kezdoErtekek = Object.fromEntries(mezok.map((m) => [m.mezonev, m.alapertek ?? ""]));

const hibaUzenet = (mezo, ertek) => {
    if (mezo.mezonev === "rendszama" && !/^[A-Z0-9-]{1,15}$/i.test(ertek)) {
        return "Érvénytelen rendszám formátum.";
    }
    if (mezo.tipus === "text") {
        if (ertek.length < mezo.minHossz) {
            return `Legalább ${mezo.minHossz} karakter kell legyen.`;
        }
        if (ertek.length > mezo.maxHossz) {
            return `Legfeljebb ${mezo.maxHossz} karakter lehet.`;
        }
    }
    if (mezo.tipus === "int" && !/^\d+$/.test(ertek)) {
        return "Egész számot adjon meg.";
    }
    if (mezo.tipus === "float" && !/^\d+(\.\d+)?$/.test(ertek)) {
        return "Számot adjon meg.";
    }
    if (mezo.minErtek !== undefined && Number(ertek) < mezo.minErtek) {
        return `Legalább ${mezo.minErtek} legyen.`;
    }
    return null;
};

const hibakKeresese = (ertekek) => {
    const hibak = {};
    mezok.forEach((mezo) => {
        const ertek = String(ertekek[mezo.mezonev] ?? "").trim();
        if (ertek === "") {
            if (!mezo.opcionalis) {
                hibak[mezo.mezonev] = "Hiányzó adat.";
            }
            return;
        }
        const uzenet = hibaUzenet(mezo, ertek);
        if (uzenet) {
            hibak[mezo.mezonev] = uzenet;
        }
    });
    return hibak;
};

const ertekAtalakitas = (mezo, ertek) => {
    const tisztitott = String(ertek ?? "").trim();
    if (tisztitott === "" && mezo.opcionalis) {
        return null;
    }

    if (mezo.tipus === "int") {
        return parseInt(tisztitott, 10);
    }
    if (mezo.tipus === "float") {
        return parseFloat(tisztitott);
    }
    if (mezo.tipus === "bool") {
        return tisztitott === "true";
    }
    return tisztitott;
};

const AddVehicle = () => {
    const navigate = useNavigate();
    const [ertekek, setErtekek] = useState(kezdoErtekek);
    const [hibak, setHibak] = useState({});
    const [kategoriak, setKategoriak] = useState([]);
    const [parkolok, setParkolok] = useState([]);
    const [helyek, setHelyek] = useState([]);
    const [betoltve, setBetoltve] = useState(false);
    const [mentesFolyamatban, setMentesFolyamatban] = useState(false);

    useEffect(() => {
        const adatokBetoltese = async () => {
            const [kat, park, hely] = await Promise.all([
                GetCategories(),
                GetParkingLots(),
                GetParkingSpots(),
            ]);
            setKategoriak(kat);
            setParkolok(park);
            setHelyek(hely);
            setBetoltve(true);
        };
        adatokBetoltese();
    }, []);

    const parkoloHelyei = helyek.filter((h) => String(h.parkolo_id) === ertekek.parkolo_id);

    const valasztoLista = {
        jarmu_kat_id: [
            { ertek: "", cimke: "Válassz..." },
            ...kategoriak.map((k) => ({ ertek: String(k.jarmu_kat_id), cimke: k.megnevezes })),
        ],
        aktiv: [
            { ertek: "true", cimke: "Aktív" },
            { ertek: "false", cimke: "Inaktív" },
        ],
        uzemanyag_tipus: [
            { ertek: "", cimke: "Válassz..." },
            ...uzemanyagLista.map((u) => ({ ertek: u, cimke: u })),
        ],
        parkolo_id: [
            { ertek: "", cimke: "Nincs parkoló" },
            ...parkolok.map((p) => ({ ertek: String(p.parkolo_id), cimke: p.park_nev })),
        ],
        park_hely_id: [
            { ertek: "", cimke: ertekek.parkolo_id ? "Nincs hely" : "Előbb válassz parkolót" },
            ...parkoloHelyei.map((h) => ({ ertek: String(h.park_hely_id), cimke: h.megnevezes })),
        ],
    };

    const valtozasKezelese = (e) => {
        const { name, value } = e.target;
        setErtekek((elozo) => {
            const uj = { ...elozo, [name]: value };

            if (name === "parkolo_id") {
                uj.park_hely_id = "";
            }

            if (name === "uzemanyag_tipus") {
                if (value === "elektromos") {
                    uj.hengerurtartalom = 0;
                } 
                else if (elozo.uzemanyag_tipus === "elektromos") {
                    uj.hengerurtartalom = "";
                }
            }

            return uj;
        });
        setHibak((elozo) => ({ ...elozo, [name]: undefined }));
    };

    const mentesKezelese = async (e) => {
        e.preventDefault();

        const uzenetek = hibakKeresese(ertekek);
        setHibak(uzenetek);
        if (Object.keys(uzenetek).length > 0) {
            return;
        }

        const adat = Object.fromEntries(
            mezok
                .filter((mezo) => mezo.mezonev !== "parkolo_id")
                .map((mezo) => [mezo.mezonev, ertekAtalakitas(mezo, ertekek[mezo.mezonev])])
        );
        adat.marka = adat.marka.toUpperCase();
        adat.rendszama = adat.rendszama.toUpperCase();
        adat.alvazszam = adat.alvazszam.toUpperCase();

        setMentesFolyamatban(true);
        try {
            await CreateVehicle(adat);
            navigate("/vehicles");
        } 
        finally {
            setMentesFolyamatban(false);
        }
    };

    const mezoBeviteli = (mezo) => {
        const osztaly = hibak[mezo.mezonev] ? inputHibaDesign : inputDesign;

        if (valasztoLista[mezo.mezonev]) {
            return (
                <select
                    name={mezo.mezonev}
                    value={ertekek[mezo.mezonev]}
                    onChange={valtozasKezelese}
                    disabled={mezo.mezonev === "park_hely_id" && !ertekek.parkolo_id}
                    className={osztaly}
                >
                    {valasztoLista[mezo.mezonev].map((o) => (
                        <option key={o.ertek} value={o.ertek}>{o.cimke}</option>
                    ))}
                </select>
            );
        }

        return (
            <input
                name={mezo.mezonev}
                type={beviteliTipus[mezo.tipus]}
                min={mezo.minErtek}
                minLength={mezo.minHossz}
                maxLength={mezo.maxHossz}
                step={mezo.tipus === "float" ? "any" : undefined}
                placeholder={mezo.helykitolto}
                value={ertekek[mezo.mezonev]}
                onChange={valtozasKezelese}
                disabled={mezo.mezonev === "hengerurtartalom" && ertekek.uzemanyag_tipus === "elektromos"}
                className={osztaly}
            />
        );
    };

    if (!betoltve) {
        return null;
    }

    return (
        <div className={kontenerDesign}>
            <div className={dobozDesign}>
                <h1 className={cimDesign}>Új jármű hozzáadása</h1>

                <form onSubmit={mentesKezelese} noValidate>
                    <div className={racsDesign}>
                        {mezok.map((mezo) => (
                            <label key={mezo.mezonev} className={mezoDesign}>
                                {mezo.cim}
                                {mezoBeviteli(mezo)}
                                <p className={hibaSzovegDesign}>{hibak[mezo.mezonev] ?? ""}</p>
                            </label>
                        ))}
                    </div>

                    <div className={gombSorDesign}>
                        <button type="button" onClick={() => navigate("/vehicles")} className={megseGombDesign}>
                            Mégse
                        </button>
                        <button type="submit" disabled={mentesFolyamatban} className={mentesGombDesign}>
                            {mentesFolyamatban ? "Mentés..." : "Mentés"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddVehicle;
