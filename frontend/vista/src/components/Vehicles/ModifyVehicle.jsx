import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GetVehicle from './GetVehicle';
import SendModifiedData from './SendModifiedData';

const ModifyVehicle = () => {
    const { id } = useParams();
    const [jarmuAdatok, setJarmuAdatok] = useState(null);
    const [attributumok, setAttributumok] = useState([
        ['Rendszám', "rendszama", "s"],
        ['Márka', "marka", "s"],
        ['Típus', "tipus", "s"],
        ['Gyártás időpontja', "gyartas_idopont", "s"],
        ['Futott km', "futott_km", "i"],
        ['Legutolsó szerviz időpontja', "legut_szerviz", "s"],
        ['Terhelhetőség', "terhelhetoseg", "i"],
        ['Műszaki lejárat', "muszaki_lejarat", "s"],
        ['Tanktérfogat', "tankterfogat", "i"],
        ['Saját tömeg', "sajat_tomeg", "i"],
        ['Üzemanyag', "uzemanyag_tipus", "s"],
        ['Alvázszám', "alvazszam", "s"],
        ['Hengerűrtartalom', "hengerurtartalom", "i"],
        ['Max teljesítmény', "max_teljesitmeny", "i"]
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
        const [cim, mezonev, tipus] = attributum;
        return (
            <>
                <label>
                    {cim}:
                    <input
                        type={tipus === "s" ? "text" : "number"}
                        value={jarmuAdatok?.[mezonev] || ''}
                        onChange={(e) => setJarmuAdatok({...jarmuAdatok, [mezonev]: (tipus === "s" ? e.target.value : parseInt(e.target.value) || 0)})}
                    />
                </label>
                <br/>
            </>
        );
    }

    return (
        <form onSubmit={(e) => e.preventDefault()}>
            {attributumok.map(attributum => inputGeneralo(attributum))}
            <button type="submit" onClick={adatMentes}>Mentés</button>
        </form>
    );
}

export default ModifyVehicle;
