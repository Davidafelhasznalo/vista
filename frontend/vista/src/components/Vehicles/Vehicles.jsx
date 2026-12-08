import { useState, useEffect, useMemo } from "react";
import { useNavigate } from 'react-router-dom';
import GetVehicles from "./GetVehicles";
import GetTrips from "./GetTrips";
import GetServices from './GetServices';
import GetUsers from './GetUsers';
import DeleteVehicle from "./DeleteVehicle";
import CalculateState from "./CalculateState";

const Vehicles = () => {
    const [jarmuvek, setJarmuvek] = useState([]);
    const [fuvarok, setFuvarok] = useState([]);
    const [szervizek, setSzervizek] = useState([]);
    const [dolgozok, setDolgozok] = useState([]);
    const [kereso, setKereso] = useState('');
    const [rendezes, setRendezes] = useState({
        oszlop: "",
        irany: true,
        tipus: "s"
    });
    const navigate = useNavigate();
    

    const szerkesztes = (jarmu_id) => {
        navigate(`modify/${jarmu_id}`);
    }

    const torles = async (jarmu_id) => {
        const szandekMegerositese = window.confirm("Biztosan törölni szeretné a járművet?");
        if (szandekMegerositese) {
            await DeleteVehicle(jarmu_id);
            setJarmuvek(prevJarmuvek => prevJarmuvek.filter((jarmu) => jarmu.jarmu_id != jarmu_id ))
        }
        else {
            alert("A törlési folyamat leállt!");
        }
    }    
    
    const jarmuvekListazasa = () => {
        return(szurtJarmuvek.map((jarmu) => 
            <tr key={jarmu.jarmu_id}>
                <td className="border border-gray-300">{jarmu.rendszama}</td>
                <td className="border border-gray-300">{jarmu.marka} {jarmu.tipus}</td>
                <td className="border border-gray-300">{jarmu.futott_km} km</td>
                <td className="border border-gray-300">{jarmu.statusz}</td>
                <td className="border border-gray-300">{jarmu.akt_hasznalo}</td>
                <td className="border border-gray-300 text-center">
                    <button 
                        value={jarmu.jarmu_id} 
                        onClick={() => szerkesztes(jarmu.jarmu_id)}
                        className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300 rounded-md px-3 py-2 font-medium transition duration-200"
                    >
                        Szerkesztés
                    </button>
                </td>
                <td className="border border-gray-300 text-center">
                    <button 
                        value={jarmu.jarmu_id} 
                        onClick={() => torles(jarmu.jarmu_id)}
                        className="w-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-md px-3 py-2 font-medium transition duration-200"
                    >
                        Törlés
                    </button>
                </td>
            </tr>));
    }

    const jarmuKartya = (jarmu) => {
        return (
            <div key={jarmu.jarmu_id} className="border border-gray-300 rounded p-4 mb-3 bg-white">
                <div className="font-bold text-lg">{jarmu.rendszama}</div>
                <div>{jarmu.marka} {jarmu.tipus}</div>
                <div>{jarmu.futott_km} km</div>
                <div>Státusz: {jarmu.statusz}</div>
                <div>Használó: {jarmu.akt_hasznalo}</div>
                <div className="flex gap-2 mt-3">
                    <button onClick={() => szerkesztes(jarmu.jarmu_id)}>Szerkesztés</button>
                    <button onClick={() => torles(jarmu.jarmu_id)}>Törlés</button>
                </div>
            </div>
        )
    };

    const rendezesiFuggveny = (a, b) => {
        const { oszlop, irany, tipus } = rendezes;
        if (!oszlop) {
            return 0;
        }

        let eredmeny;
        if (tipus === "i") {
            eredmeny = Number(a[oszlop]) - Number(b[oszlop]);
        } 
        else if (tipus === "e") {
            const statuszRangsor = {
                "Szabad": 1,
                "Használatban": 2,
                "Szervízben": 3
            };
            eredmeny = statuszRangsor[a[oszlop]] - statuszRangsor[b[oszlop]];
        }
        else {
            eredmeny = String(a[oszlop]).localeCompare(String(b[oszlop]), "hu");
        }
        return irany ? eredmeny : -eredmeny;
    };
    
    const jarmuvekRendezese = (tipus, oszlop) => {
        const ujIrany = (rendezes.oszlop === oszlop) ? !rendezes.irany : true;
        setRendezes({ 
            oszlop, 
            irany: ujIrany, 
            tipus 
        });
    };
                
    useEffect(() => {
        const betoltes = async () => {
            const jarmuAdatok = await GetVehicles();
            setJarmuvek(jarmuAdatok);
            const fuvarAdatok = await GetTrips();
            setFuvarok(fuvarAdatok);
            const szervizAdatok = await GetServices();
            setSzervizek(szervizAdatok);
            const dolgozoAdatok = await GetUsers();
            setDolgozok(dolgozoAdatok);
        };
        betoltes();
    }, []);
                
                
    const osszesJarmuadat = useMemo(() => {
        return jarmuvek.map(jarmu => {
            const aktStatusz = CalculateState(jarmu, fuvarok, szervizek, dolgozok);
            return {
                ...jarmu,
                teljes_nev: `${jarmu.marka} ${jarmu.tipus}`,
                statusz: aktStatusz[0],
                akt_hasznalo: aktStatusz[1]
            };
        });
    }, [jarmuvek, fuvarok, szervizek, dolgozok]);

    const szurtJarmuvek = osszesJarmuadat
        .filter(jarmu => {
            const keresett = kereso.trim().toLowerCase();
            const rendszam = (jarmu.rendszama ?? "").toLowerCase();
            const nev = (jarmu.teljes_nev ?? "").toLowerCase();
            return rendszam.includes(keresett) || nev.includes(keresett);
        })
        .sort((a, b) => rendezesiFuggveny(a, b));
                
    const tablazatGeneralo = () => {
        return(
            <>
                <input
                    type="text"
                    placeholder="Keresés rendszámra vagy járműre..."
                    className="w-full md:w-1/2 border border-gray-400 px-2 mx-auto my-3 block rounded"
                    value={kereso}
                    onChange={(e) => setKereso(e.target.value)}
                />
                <div className="hidden md:block">
                    <table className="table-auto border-separate border border-gray-400 w-3/4 margin mx-auto">
                        <thead>
                            <tr>
                                <th className="border border-gray-300">
                                    <button onClick={() => jarmuvekRendezese('s', "rendszama")}>Rendszám {rendezes.oszlop === "rendszama" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="border border-gray-300">
                                    <button onClick={() => jarmuvekRendezese('s', "teljes_nev")}>Jármű {rendezes.oszlop === "teljes_nev" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="border border-gray-300">
                                    <button onClick={() => jarmuvekRendezese('i', "futott_km")}>Futott {rendezes.oszlop === "futott_km" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="border border-gray-300">
                                    <button onClick={() => jarmuvekRendezese('e', "statusz")}>Státusz {rendezes.oszlop === "statusz" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="border border-gray-300">
                                    <button onClick={() => jarmuvekRendezese('s', "akt_hasznalo")}>Használó {rendezes.oszlop === "akt_hasznalo" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>                            
                                <th className="border border-gray-300">Művelet_1</th>
                                <th className="border border-gray-300">Művelet_2</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jarmuvekListazasa()}
                        </tbody>
                    </table>
                </div>
                <div className="mx-4 my-4 block md:hidden">
                    <button onClick={() => jarmuvekRendezese('s', "rendszama")}>Rendszám rendezése</button><br/>
                    <button onClick={() => jarmuvekRendezese('s', "teljes_nev")}>Jármű rendezése</button><br/>
                    <button onClick={() => jarmuvekRendezese('i', "futott_km")}>Futott km rendezése</button><br/>
                    <button onClick={() => jarmuvekRendezese('e', "statusz")}>Státusz rendezése</button><br/>
                    <button onClick={() => jarmuvekRendezese('s', "akt_hasznalo")}>Használó rendezése</button>
                </div>
                <div className="mx-4 block md:hidden">
                    {szurtJarmuvek.map(jarmuKartya)}
                </div>
            </>
        );
    }

    return(
        tablazatGeneralo()
    );
}

export default Vehicles;
