import { useEffect } from "react";

let hatterDesign = "fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4";
let dobozDesign = "bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto";
let cimDesign = "text-lg font-bold";
let alcimDesign = "text-gray-500 text-sm mb-4";
let tablaDesign = "w-full border-collapse text-sm mb-6";
let thDesign = "border border-gray-300 bg-gray-100 px-2 py-1 text-left font-medium w-2/5";
let tdDesign = "border border-gray-300 px-2 py-1 break-all";
let gombSorDesign = "flex justify-end";
let bezarasGombDesign = "bg-gray-800 hover:bg-gray-700 text-white rounded-md px-4 py-2 font-medium transition duration-200";

const cimkek = {
    jarmu_id: "Azonosító",
    jarmu_kat_id: "Kategória",
    park_hely_id: "Parkolóhely",
    aktiv: "Aktív",
    futott_km: "Futott km",
    marka: "Márka",
    tipus: "Típus",
    legut_szerviz: "Legutolsó szerviz",
    gyartas_idopont: "Gyártás időpontja",
    terhelhetoseg: "Terhelhetőség",
    muszaki_lejarat: "Műszaki lejárat",
    tankterfogat: "Tanktérfogat",
    sajat_tomeg: "Saját tömeg",
    uzemanyag_tipus: "Üzemanyag",
    rendszama: "Rendszám",
    alvazszam: "Alvázszám",
    hengerurtartalom: "Hengerűrtartalom",
    max_teljesitmeny: "Max teljesítmény",
    teljes_nev: "Teljes név",
    statusz: "Státusz",
    akt_hasznalo: "Használó",
};

const ertekFormaz = (ertek) => {
    if (ertek === null || ertek === undefined || ertek === "") {
        return "–";
    }
    if (typeof ertek === "number") {
        return ertek.toLocaleString("hu-HU");
    }
    if (typeof ertek === "object") {
        return JSON.stringify(ertek);
    }
    return String(ertek);
};

const StatModal = ({ isOpen, onClose, jarmu }) => {
    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const billentyuKezelese = (e) => {
            if (e.key === "Escape") {
                onClose?.();
            }
        };
        document.addEventListener("keydown", billentyuKezelese);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", billentyuKezelese);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    if (!isOpen || !jarmu) {
        return null;
    }

    return (
        <div className={hatterDesign} onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={`${jarmu.marka} ${jarmu.tipus}` || "Jármű adatai"}
                className={dobozDesign}
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className={cimDesign}>{`${jarmu.marka} ${jarmu.tipus}` || "Jármű adatai"}</h2>
                <p className={alcimDesign}>{jarmu.rendszama}</p>
                <table className={tablaDesign}>
                    <tbody>
                        {Object.keys(jarmu).map((kulcs) => (
                            <tr key={kulcs}>
                                <th className={thDesign}>{cimkek[kulcs] ?? kulcs}</th>
                                <td className={tdDesign}>{ertekFormaz(jarmu[kulcs])}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className={gombSorDesign}>
                    <button type="button" onClick={onClose} className={bezarasGombDesign}>
                        Bezárás
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StatModal;
