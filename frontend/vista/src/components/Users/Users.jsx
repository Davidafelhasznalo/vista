import { useState, useEffect, useMemo } from "react";
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/LoginContext.jsx";
import GetUsers from "../Vehicles/GetUsers";
import GetRoles from "../Registration/GetRoles";
import DeleteUser from "./DeleteUsers";
import ConfirmModal from "../Modal/ConfirmModal";

const Users = () => {
    const { isLogged, isAdmin, user } = useAuth();
    const [dolgozok, setDolgozok] = useState([]);
    const [szerepkorok, setSzerepkorok] = useState([]);
    const [kereso, setKereso] = useState('');
    const [rendezes, setRendezes] = useState({
        oszlop: "",
        irany: true
    });
    const [torlendo, setTorlendo] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const betoltes = async () => {
            const dolgozoAdatok = await GetUsers();
            setDolgozok(dolgozoAdatok || []);
            const szerepkorAdatok = await GetRoles();
            setSzerepkorok(szerepkorAdatok || []);
        };
        if (isLogged && isAdmin) {
            betoltes();
        }
    }, [isLogged, isAdmin]);

    const osszesDolgozoadat = useMemo(() => {
        return dolgozok
            .filter(dolgozo => dolgozo.aktiv != 0)
            .map(dolgozo => {
                const szerepkor = szerepkorok.find(sz => sz.jog_id == dolgozo.jog_id);
                return {
                    ...dolgozo,
                    teljes_nev: `${dolgozo.vez_nev} ${dolgozo.ker_nev}`,
                    szerepkor: szerepkor ? szerepkor.jogkor_megnevezes : "---"
                };
            });
    }, [dolgozok, szerepkorok]);

    const rendezesiFuggveny = (a, b) => {
        const { oszlop, irany } = rendezes;
        if (!oszlop) {
            return 0;
        }
        const eredmeny = String(a[oszlop]).localeCompare(String(b[oszlop]), "hu");
        return irany ? eredmeny : -eredmeny;
    };

    const dolgozokRendezese = (oszlop) => {
        const ujIrany = (rendezes.oszlop === oszlop) ? !rendezes.irany : true;
        setRendezes({
            oszlop,
            irany: ujIrany
        });
    };

    const szurtDolgozok = osszesDolgozoadat
        .filter(dolgozo => {
            const keresett = kereso.trim().toLowerCase();
            const nev = dolgozo.teljes_nev.toLowerCase();
            const email = (dolgozo.email ?? "").toLowerCase();
            return nev.includes(keresett) || email.includes(keresett);
        })
        .sort((a, b) => rendezesiFuggveny(a, b));

    if (!isLogged || !isAdmin) {
        return <Navigate to="/" replace />;
    }

    const szerkesztes = (dolgozo_id) => {
        navigate(`modify/${dolgozo_id}`);
    }

    const torles = async () => {
        const sikeres = await DeleteUser(torlendo.dolgozo_id);
        if (sikeres) {
            setDolgozok(prevDolgozok => prevDolgozok.filter((dolgozo) => dolgozo.dolgozo_id != torlendo.dolgozo_id));
        }
        else {
            alert("A törlés nem sikerült!");
        }
        setTorlendo(null);
    }

    const sajatFiok = (dolgozo) => {
        return user && user.dolgozo_id == dolgozo.dolgozo_id;
    }

    const dolgozokListazasa = () => {
        return(szurtDolgozok.map((dolgozo) =>
            <tr key={dolgozo.dolgozo_id}>
                <td className="border-t px-4 py-2">{dolgozo.teljes_nev}</td>
                <td className="border-t px-4 py-2">{dolgozo.email}</td>
                <td className="border-t px-4 py-2">{dolgozo.szerepkor}</td>
                <td className="border-t px-4 py-2 text-center">
                    <button className="cursor-pointer rounded-full border px-3 py-1 text-sm" onClick={() => szerkesztes(dolgozo.dolgozo_id)}>Szerkesztés</button>
                </td>
                <td className="border-t px-4 py-2 text-center">
                    <button className="cursor-pointer rounded-full border border-red-300 px-3 py-1 text-sm text-red-700 disabled:cursor-not-allowed disabled:opacity-40" onClick={() => setTorlendo(dolgozo)} disabled={sajatFiok(dolgozo)}>Törlés</button>
                </td>
            </tr>));
    }

    const dolgozoKartya = (dolgozo) => {
        return (
            <div key={dolgozo.dolgozo_id} className="mb-3 rounded-xl border bg-surface p-4">
                <div className="text-lg font-bold">{dolgozo.teljes_nev}</div>
                <div className="break-all">{dolgozo.email}</div>
                <div>Szerepkör: {dolgozo.szerepkor}</div>
                <div className="mt-3 flex gap-2">
                    <button className="cursor-pointer rounded-full border px-3 py-1 text-sm" onClick={() => szerkesztes(dolgozo.dolgozo_id)}>Szerkesztés</button>
                    <button className="cursor-pointer rounded-full border border-red-300 px-3 py-1 text-sm text-red-700 disabled:cursor-not-allowed disabled:opacity-40" onClick={() => setTorlendo(dolgozo)} disabled={sajatFiok(dolgozo)}>Törlés</button>
                </div>
            </div>
        )
    };

    const tablazatGeneralo = () => {
        return(
            <div className="mx-auto w-full max-w-6xl px-4 py-6">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
                    <input
                        type="text"
                        placeholder="Keresés név / e-mail alapján..."
                        className="w-full rounded-md border bg-bg px-3 py-2 sm:w-1/2"
                        value={kereso}
                        onChange={(e) => setKereso(e.target.value)}
                    />
                    <button className="cursor-pointer rounded-full bg-akcent px-4 py-2 text-sm text-akcent-szoveg" onClick={() => navigate('/registration')}>+ Új felhasználó</button>
                </div>
                <div className="hidden overflow-x-auto rounded-xl border bg-surface md:block">
                    <table className="w-full table-auto">
                        <thead className="bg-surface-alt">
                            <tr>
                                <th className="px-4 py-2 text-left">
                                    <button onClick={() => dolgozokRendezese("teljes_nev")}>Név {rendezes.oszlop === "teljes_nev" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="px-4 py-2 text-left">
                                    <button onClick={() => dolgozokRendezese("email")}>E-mail {rendezes.oszlop === "email" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="px-4 py-2 text-left">
                                    <button onClick={() => dolgozokRendezese("szerepkor")}>Szerepkör {rendezes.oszlop === "szerepkor" ? (rendezes.irany ? "▲" : "▼") : ""}</button>
                                </th>
                                <th className="px-4 py-2">Művelet_1</th>
                                <th className="px-4 py-2">Művelet_2</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dolgozokListazasa()}
                        </tbody>
                    </table>
                </div>
                <div className="my-4 block md:hidden">
                    <button className="mr-2 rounded-full border px-3 py-1 text-sm" onClick={() => dolgozokRendezese("teljes_nev")}>Név rendezése</button>
                    <button className="mr-2 rounded-full border px-3 py-1 text-sm" onClick={() => dolgozokRendezese("email")}>E-mail rendezése</button>
                    <button className="rounded-full border px-3 py-1 text-sm" onClick={() => dolgozokRendezese("szerepkor")}>Szerepkör rendezése</button>
                </div>
                <div className="block md:hidden">
                    {szurtDolgozok.map(dolgozoKartya)}
                </div>
                {torlendo && (
                    <ConfirmModal cim="Felhasználó törlése" onConfirm={torles} onCancel={() => setTorlendo(null)}>
                        Biztosan törölni szeretné a következő felhasználót: {torlendo.teljes_nev}?
                    </ConfirmModal>
                )}
            </div>
        );
    }

    return(
        tablazatGeneralo()
    );
}

export default Users;