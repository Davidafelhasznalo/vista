import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GetVehicle from './GetVehicle';
import SendModifiedData from './SendModifiedData';

const ModifyVehicle = () => {
    const { id } = useParams();
    const [jarmuAdatok, setJarmuAdatok] = useState(null);
    const [attributumok, setAttributumok] = useState(['Rendszám', 'Márka', 'Típus', 'Gyártás időpontja', 'Futott km', 'Legutolsó szerviz időpontja', 'Terhelhetőség', 'Műszaki lejárat', 'Tanktérfogat', 'Saját tömeg', 'Üzemanyag', 'Alvázszám', 'Hengerűrtartalom', 'Max teljesítmény']);
    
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

    return (
        <form onSubmit={(e) => e.preventDefault()}>
            <label>
                Rendszám:
                <input
                    type="text"
                    value={jarmuAdatok?.rendszama || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, rendszama: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Márka:
                <input
                    type="text"
                    value={jarmuAdatok?.marka || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, marka: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Típus:
                <input
                    type="text"
                    value={jarmuAdatok?.tipus || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, tipus: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Gyártás időpontja:
                <input
                    type="text"
                    value={jarmuAdatok?.gyartas_idopont || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, gyartas_idopont: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Futott km:
                <input
                    type="number"
                    value={jarmuAdatok?.futott_km || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, futott_km: parseInt(e.target.value) || 0})}
                />
            </label>
            <br/>
            <label>
                Legutolsó szerviz időpontja:
                <input
                    type="text"
                    value={jarmuAdatok?.legut_szerviz || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, legut_szerviz: e.target.value})}
                />
            </label>
            <br/>
            Terhelhetőség:
            <label>
                <input
                    type="number"
                    value={jarmuAdatok?.terhelhetoseg || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, terhelhetoseg: parseInt(e.target.value) || 0})}
                />
            </label>
            <br/>
            <label>
                Műszaki lejárat:
                <input
                    type="text"
                    value={jarmuAdatok?.muszaki_lejarat || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, muszaki_lejarat: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Tanktérfogat:
                <input
                    type="number"
                    value={jarmuAdatok?.tankterfogat || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, tankterfogat: parseInt(e.target.value) || 0})}
                />
            </label>
            <br/>
            <label>
                Saját tömeg:
                <input
                    type="number"
                    value={jarmuAdatok?.sajat_tomeg || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, sajat_tomeg: parseInt(e.target.value) || 0})}
                />
            </label>
            <br/>
            <label>
                Üzemanyag:
                <input
                    type="text"
                    value={jarmuAdatok?.uzemanyag_tipus || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, uzemanyag_tipus: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Alvázszám:
                <input
                    type="text"
                    value={jarmuAdatok?.alvazszam || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, alvazszam: e.target.value})}
                />
            </label>
            <br/>
            <label>
                Hengerűrtartalom:
                <input
                    type="number"
                    value={jarmuAdatok?.hengerurtartalom || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, hengerurtartalom: parseInt(e.target.value) || 0})}
                />
            </label>
            <br/>
            <label>
                Max teljesítmény:
                <input
                    type="number"
                    value={jarmuAdatok?.max_teljesitmeny || ''}
                    onChange={(e) => setJarmuAdatok({...jarmuAdatok, max_teljesitmeny: parseInt(e.target.value) || 0})}
                />
            </label>
            <br/>
            <button type="submit" onClick={adatMentes}>Mentés</button>
        </form>
    );
}

export default ModifyVehicle;
