import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GetVehicle from './GetVehicle';
import SendModifiedData from './SendModifiedData';

let formDesign = "mx-auto my-6 w-full max-w-3xl rounded-lg bg-white p-6 shadow-xl";
let cimDesign = "mb-4 text-lg font-bold";
let racsDesign = "grid grid-cols-1 gap-4 md:grid-cols-2";
let labelDesign = "flex flex-col text-sm text-gray-600";
let inputDesign = "mt-1 rounded-md border border-gray-300 px-2 py-1 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-300";
let gombSorDesign = "mt-6 flex justify-end";
let mentesGombDesign = "bg-gray-800 hover:bg-gray-700 text-white rounded-md px-4 py-2 font-medium transition duration-200";
let csontDesign = "animate-pulse rounded-md bg-gray-200";

const attributumok = [
    ['Rendszám', "rendszama"],
    ['Márka', "marka"],
    ['Típus', "tipus"],
    ['Gyártás időpontja', "gyartas_idopont"],
    ['Futott km', "futott_km"],
    ['Legutolsó szerviz időpontja', "legut_szerviz"],
    ['Terhelhetőség', "terhelhetoseg"],
    ['Műszaki lejárat', "muszaki_lejarat"],
    ['Tanktérfogat', "tankterfogat"],
    ['Saját tömeg', "sajat_tomeg"],
    ['Üzemanyag', "uzemanyag_tipus"],
    ['Alvázszám', "alvazszam"],
    ['Hengerűrtartalom', "hengerurtartalom"],
    ['Max teljesítmény', "max_teljesitmeny"],
];

const JarmuSkeleton = () => (
    <div className={formDesign} aria-busy="true" aria-label="Jármű adatainak betöltése">
        <h2 className={cimDesign}>Jármű szerkesztése</h2>
        <div className={racsDesign}>
            {attributumok.map(([cim, mezonev]) => (
                <div key={mezonev} className={labelDesign}>
                    {cim}
                    <div className={`${csontDesign} mt-1 h-[30px] w-full`} />
                </div>
            ))}
        </div>
        <div className={gombSorDesign}>
            <div className={`${csontDesign} h-10 w-24`} />
        </div>
    </div>
);

const ModifyVehicle = () => {
    const { id } = useParams();
    const [jarmuAdatok, setJarmuAdatok] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const betoltes = async () => {
            setJarmuAdatok(null);
            const jarmu = await GetVehicle(id);
            setJarmuAdatok(jarmu);
        };
        betoltes();
    }, [id]);

    const adatMentes = async (e) => {
        e.preventDefault();
        await SendModifiedData(jarmuAdatok);
        navigate(`/vehicles`);
    };

    const mezoValtozas = (mezonev, e) => {
        const ertek = typeof jarmuAdatok[mezonev] === "string"
            ? e.target.value
            : parseInt(e.target.value) || 0;
        setJarmuAdatok({ ...jarmuAdatok, [mezonev]: ertek });
    };

    if (!jarmuAdatok) return <JarmuSkeleton />;

    return (
        <form onSubmit={adatMentes} className={formDesign}>
            <h2 className={cimDesign}>Jármű szerkesztése</h2>
            <div className={racsDesign}>
                {attributumok.map(([cim, mezonev]) => (
                    <label key={mezonev} className={labelDesign}>
                        {cim}
                        <input
                            type={typeof jarmuAdatok[mezonev] === "string" ? "text" : "number"}
                            value={jarmuAdatok[mezonev] ?? ""}
                            onChange={(e) => mezoValtozas(mezonev, e)}
                            className={inputDesign}
                        />
                    </label>
                ))}
            </div>
            <div className={gombSorDesign}>
                <button type="submit" className={mentesGombDesign}>Mentés</button>
            </div>
        </form>
    );
};

export default ModifyVehicle;
