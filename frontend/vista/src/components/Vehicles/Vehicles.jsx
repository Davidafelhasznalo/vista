import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import GetVehicles from "./GetVehicles";
import GetTrips from "./GetTrips";
import GetServices from './GetServices';
import GetUsers from './GetUsers';
import DeleteVehicle from "./DeleteVehicle";

const Vehicles = () => {
    const [osszesJarmuadat, setOsszesJarmuadat] = useState([]);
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

    const statusz = (jarmu) => {
        const jarmuFuvarjai = fuvarok.filter(fuv => fuv.jarmu_id == jarmu.jarmu_id);
        const jarmuSzervizei = szervizek.filter(szer => szer.jarmu_id == jarmu.jarmu_id);
        let statuszVissza = ["Szabad", "---"];
        let aktDatObj = new Date();
        const aktDatum = new Date(`${aktDatObj.getFullYear()}-${(aktDatObj.getMonth() + 1)}-${aktDatObj.getDate()}`);
        for (let i = 0; i < jarmuSzervizei.length; i++) {
            const kezdDatum = new Date(jarmuSzervizei[i].jav_kezd_datum);
            const befDatum = new Date(jarmuSzervizei[i].jav_bef_datum);
            if (kezdDatum < aktDatum && befDatum > aktDatum) {
                statuszVissza[0] = "Szervízben";
                return statuszVissza;
            }
        }
        for (let i = 0; i < jarmuFuvarjai.length; i++) {
            const indDatum = new Date(jarmuFuvarjai[i].indulas_datum);
            const erkDatum = new Date(jarmuFuvarjai[i].erkezes_datum);
            if (indDatum <= aktDatum && erkDatum >= aktDatum) {
                statuszVissza[0] = "Használatban";
                const aktHasznalo = dolgozok.find(dolg => dolg.dolgozo_id == jarmuFuvarjai[i].dolgozo_id);
                if (aktHasznalo) {
                    statuszVissza[1] = `${aktHasznalo.vez_nev} ${aktHasznalo.ker_nev}`;
                }
                else {
                    statuszVissza[1] = "Ismeretlen felhasználó!";
                }
                return statuszVissza;
            }
        }
        return statuszVissza;   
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
                    <button value={jarmu.jarmu_id} onClick={() => szerkesztes(jarmu.jarmu_id)}>Szerkesztés</button>
                </td>
                <td className="border border-gray-300 text-center">
                    <button value={jarmu.jarmu_id} onClick={() => torles(jarmu.jarmu_id)}>Törlés</button>
                </td>
            </tr>));
    }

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
                
                
    useEffect(() => {
        const kiegeszitettAdatok = jarmuvek.map(jarmu => {
            const aktStatusz = statusz(jarmu);
            return {
                ...jarmu,
                teljes_nev: `${jarmu.marka} ${jarmu.tipus}`,
                statusz: aktStatusz[0],
                akt_hasznalo: aktStatusz[1]
            }
        });
        setOsszesJarmuadat(kiegeszitettAdatok);
    }, [jarmuvek, fuvarok, szervizek, dolgozok]);


    const szurtJarmuvek = osszesJarmuadat
        .filter(jarmu => {
            const keresett = kereso.trim().toLowerCase();
            return jarmu.rendszama.toLowerCase().includes(keresett) || jarmu.teljes_nev.toLowerCase().includes(keresett);
        })
        .sort(rendezesiFuggveny);
                
    const tablazatGeneralo = () => {
        return(
            <>
                <input
                    type="text"
                    placeholder="Keresés rendszámra vagy járműre..."
                    className="w-1/2 border border-gray-400 px-2"
                    value={kereso}
                    onChange={(e) => setKereso(e.target.value)}
                />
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
            </>
        );
    }

    return(
        tablazatGeneralo()
    );
}

export default Vehicles;
