import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GetVehicle from './GetVehicle';
import SendModifiedData from './SendModifiedData';

let formDesign = "mx-auto my-6 w-11/12 max-w-[1800px] rounded-lg bg-white/25 p-6 shadow-lg ring-1 ring-white/40 backdrop-blur-md";
let cimDesign = "text-xl font-semibold text-gray-800";
let cimSzovegDesign = "flex items-end leading-tight";
let racsDesign = "";
let labelDesign = "";
let inputDesign = "rounded-md border border-gray-300 px-2 py-1 text-gray-900 shadow-sm focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-300";
let mentesGombDesign = "self-end w-full rounded-md bg-gray-800 px-4 py-2 font-medium text-white transition duration-200 hover:bg-gray-700";

const ModifyVehicle = () => {
    const { id } = useParams();
    const [jarmuAdatok, setJarmuAdatok] = useState(null);
    const [attributumok, setAttributumok] = useState([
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
        ['Max teljesítmény', "max_teljesitmeny"]
    ]);
    
    useEffect(() => {
        const betoltes = async () => {
            const jarmu = await GetVehicle(id);
            setJarmuAdatok(jarmu);
            console.log(jarmu);
        } 
        betoltes();
    }, []);

    const adatMentes = async (e) => {
        SendModifiedData(jarmuAdatok);
    }

    const inputGeneralo = (attributum) => {
        const [cim, mezonev] = attributum;
        return (
            <>
                <label key={mezonev} className={labelDesign}>
                    <span className={cimSzovegDesign}>{cim}</span>
                    <input
                        type={typeof jarmuAdatok?.[mezonev] === "string" ? "text" : "number"}
                        value={jarmuAdatok?.[mezonev] || ''}
                        onChange={(e) => setJarmuAdatok({...jarmuAdatok, [mezonev]: (typeof jarmuAdatok?.[mezonev] === "string" ? e.target.value : parseInt(e.target.value) || 0)})}
                        className={inputDesign}
                    />
                </label>
                <br/>
            </>
        );
    }

    return (
        <form onSubmit={(e) => e.preventDefault()} className={formDesign}>
            <h2 className={cimDesign}>Jármű szerkesztése</h2>
            <div className={racsDesign}>
                {attributumok.map(attributum => inputGeneralo(attributum))}
            </div>
            <button type="submit" onClick={adatMentes} className={mentesGombDesign}>Mentés</button>
        </form>
    );
}

export default ModifyVehicle;
