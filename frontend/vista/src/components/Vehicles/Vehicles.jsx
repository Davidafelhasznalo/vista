import { useState, useEffect, useMemo } from "react";
import { useNavigate } from 'react-router-dom';
import GetVehicles from "./GetVehicles";
import GetTrips from "./GetTrips";
import GetServices from './GetServices';
import GetUsers from './GetUsers';
import DeleteVehicle from "./DeleteVehicle";
import CalculateState from "./CalculateState";
import { useConfirm } from "./ConfirmModal";
import StatModal from "./StatModal";


// ismetlodo designok
let tdDesign = "border border-gray-300 pl-2";
let thDesign = "border border-gray-300 bg-gray-100";
let muveletCellaDesign = "border border-gray-300 px-1 py-1 w-px whitespace-nowrap";
let muveletSorDesign = "flex items-center justify-center gap-1";
let muveletGombAlapDesign = "whitespace-nowrap border px-2 py-1 text-sm font-medium transition duration-200";
let adatokGombDesign = `${muveletGombAlapDesign} bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-300`;
let szerkesztesGombDesign = `${muveletGombAlapDesign} bg-blue-100 hover:bg-blue-200 text-blue-700 border-blue-300`;
let torlesGombDesign = `${muveletGombAlapDesign} bg-red-50 hover:bg-red-100 text-red-700 border-red-200`;

const Vehicles = () => {
    const [jarmuvek, setJarmuvek] = useState([]);
    const [fuvarok, setFuvarok] = useState([]);
    const [szervizek, setSzervizek] = useState([]);
    const [dolgozok, setDolgozok] = useState([]);
    const [kereso, setKereso] = useState('');
    const [rendezes, setRendezes] = useState({
        oszlop: "",
        irany: true,    // true = asc, false = desc
        tipus: "s"
    });
    const [confirmDialog, askConfirm] = useConfirm();
      const [open, setOpen] = useState(false);
      const [kivalasztottJarmu, setKivalasztottJarmu] = useState(null);
    const navigate = useNavigate();

    const szerkesztes = (jarmu_id) => {
        navigate(`modify/${jarmu_id}`);
    }

    const adatokMegjelenitese = (jarmu) => {
        setKivalasztottJarmu(jarmu);
        setOpen(true);
    };

    const torles = async (jarmu_id) => {
        const megerositve = await askConfirm({
            title: "Jármű törlése",
            message: `Biztosan törlöd ezt: "${jarmu_id}"? Ez a művelet nem vonható vissza.`,
            confirmText: "Törlés",
            danger: true,
        });

        if (megerositve) {
            await DeleteVehicle(jarmu_id);
            setJarmuvek(prevJarmuvek => prevJarmuvek.filter((jarmu) => jarmu.jarmu_id != jarmu_id));
        }
    }

    const statusSzinezes = (statusz) => {
        switch (statusz) {
            case "Szabad":
                return "bg-green-200 text-green-800";
            case "Használatban":
                return "bg-yellow-200 text-yellow-800";
            case "Szervízben":
                return "bg-red-200 text-red-800";
            default:
                return "bg-gray-200 text-gray-800";
        }
    };

    const muveletGombok = (jarmu) => (
        <div className={muveletSorDesign}>
            <button onClick={() => adatokMegjelenitese(jarmu)} className={adatokGombDesign}>Adatok</button>
            <button onClick={() => szerkesztes(jarmu.jarmu_id)} className={szerkesztesGombDesign}>Szerkesztés</button>
            <button onClick={() => torles(jarmu.jarmu_id)} className={torlesGombDesign}>Törlés</button>
        </div>
    );

    const jarmuvekListazasa = () => {
        return(szurtJarmuvek.map((jarmu) => 
            <tr key={jarmu.jarmu_id}>
                <td className={tdDesign}>{jarmu.rendszama}</td>
                <td className={tdDesign}>{jarmu.marka} {jarmu.tipus}</td>
                <td className={tdDesign}>{jarmu.futott_km} km</td>
                <td className={`${tdDesign} ${statusSzinezes(jarmu.statusz)}`}>{jarmu.statusz}</td>
                <td className={tdDesign}>
                    <img
                        src={`${jarmu.akt_hasznalo != "---" ? "/images/icons/user.png" : "/images/icons/carkey.png"}`}
                        style={{
                            width: "20px",
                            height: "20px",
                            display: "inline-block",
                            marginRight: "5px",
                        }}
                    />
                    {jarmu.akt_hasznalo}
                </td>
                <td className={muveletCellaDesign}>
                    {muveletGombok(jarmu)}
                </td>
                {/* <td className={`${tdDesignPaddingNelkul} text-center h-px`}>
                    <button onClick={() => adatokMegjelenitese(jarmu)} className={`${szerkesztesGombDesign} block h-full`}>Adatok</button>
                </td>
                <td className={`${tdDesignPaddingNelkul} text-center h-px`}>
                    <button onClick={() => szerkesztes(jarmu.jarmu_id)} className={`${szerkesztesGombDesign} block h-full`}>Szerkesztés</button>
                </td>
                <td className={`${tdDesignPaddingNelkul} text-center h-px`}>
                    <button onClick={() => torles(jarmu.jarmu_id)} className={`${torlesGombDesign} block h-full`}>Törlés</button>
                </td> */}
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
                <div className="mt-3">
                    {muveletGombok(jarmu)}
                </div>
                {/* <div className="flex gap-2 mt-3">
                    <button onClick={() => adatokMegjelenitese(jarmu)} className={szerkesztesGombDesign}>Adatok</button>
                    <button onClick={() => szerkesztes(jarmu.jarmu_id)} className={szerkesztesGombDesign}>Szerkesztés</button>
                    <button onClick={() => torles(jarmu.jarmu_id)} className={torlesGombDesign}>Törlés</button>
                </div> */}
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

    const statuszSzerintHanyDB = useMemo(() => {
        return osszesJarmuadat.reduce((acc, jarmu) => {
            acc[jarmu.statusz] = (acc[jarmu.statusz] || 0) + 1;
            return acc;
        }, {});
    }, [osszesJarmuadat]);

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
            <div>
                <div className="flex flex-col w-3/4 mx-auto justify-between items-center border rounded-md border-gray-300 mb-1">
                    <input
                        type="text"
                        placeholder="Keresés rendszámra vagy járműre..."
                        className="w-3/4 border border-gray-400 px-2 mx-auto my-3 block rounded"
                        value={kereso}
                        onChange={(e) => setKereso(e.target.value)}
                    />
                    <div className="flex justify-center mb-1">
                        <span className="mr-4 bg-green-200 text-green-800 rounded-2xl px-2 py-1">Szabad: {statuszSzerintHanyDB["Szabad"] || 0}</span>
                        <span className="mr-4 bg-yellow-200 text-yellow-800 rounded-2xl px-2 py-1">Használatban: {statuszSzerintHanyDB["Használatban"] || 0}</span>
                        <span className="mr-4 bg-red-200 text-red-800 rounded-2xl px-2 py-1">Szervízben: {statuszSzerintHanyDB["Szervízben"] || 0}</span>
                    </div>
                </div>
                <div className="hidden md:block">
                    <table className="table-auto border-separate border border-gray-400 rounded w-3/4 margin mx-auto">
                        <thead>
                            <tr>
                                <th className={thDesign}>
                                    <button onClick={() => jarmuvekRendezese('s', "rendszama")}>Rendszám {rendezes.oszlop === "rendszama" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className={thDesign}>
                                    <button onClick={() => jarmuvekRendezese('s', "teljes_nev")}>Jármű {rendezes.oszlop === "teljes_nev" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className={thDesign}>
                                    <button onClick={() => jarmuvekRendezese('i', "futott_km")}>Futott {rendezes.oszlop === "futott_km" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className={thDesign}>
                                    <button onClick={() => jarmuvekRendezese('e', "statusz")}>Státusz {rendezes.oszlop === "statusz" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className={thDesign}>
                                    <button onClick={() => jarmuvekRendezese('s', "akt_hasznalo")}>Használó {rendezes.oszlop === "akt_hasznalo" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className={thDesign}>Műveletek</th>
                                {/* <th className={thDesign}>Adatok</th>                        
                                <th className={thDesign}>Művelet_1</th>
                                <th className={thDesign}>Művelet_2</th> */}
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
            </div>
        );
    }

    return(
        <>
            {tablazatGeneralo()}
            {confirmDialog}
            <StatModal isOpen={open} onClose={() => setOpen(false)} jarmu={kivalasztottJarmu}/>
        </>
    );
}

export default Vehicles;
