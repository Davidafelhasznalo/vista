import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../../context/LoginContext.jsx";
import SendRegistration from "./SendRegistration";
import GetRoles from "./GetRoles";

const beviteli = 'block w-full rounded-md border bg-bg px-3 py-2 focus:border-akcent focus:outline-none focus:ring-2 focus:ring-akcent/25';

const kezdoAdatok = {
    jog_id: "",
    vez_eng_id: "",
    telszam: "",
    email: "",
    ker_nev: "",
    vez_nev: ""
};

const Registration = () => {
    const { isLogged, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [adatok, setAdatok] = useState(kezdoAdatok);
    const [szerepkorok, setSzerepkorok] = useState([]);
    const [hiba, setHiba] = useState("");
    const [siker, setSiker] = useState("");
    const [mentesFolyamatban, setMentesFolyamatban] = useState(false);

    useEffect(() => {
        const betoltes = async () => {
            const szerepkorAdatok = await GetRoles();
            setSzerepkorok(szerepkorAdatok || []);
        };
        if (isLogged && isAdmin) {
            betoltes();
        }
    }, [isLogged, isAdmin]);

    if (!isLogged || !isAdmin) {
        return <Navigate to="/" replace />;
    }

    const valtozas = (e) => {
        setAdatok({ ...adatok, [e.target.name]: e.target.value });
    }

    const regisztracio = async (e) => {
        e.preventDefault();
        setHiba("");
        setSiker("");

        const hianyzik = Object.values(adatok).some((ertek) => ertek.trim() === "");
        if (hianyzik) {
            setHiba("Minden mező kitöltése kötelező!");
            return;
        }

        setMentesFolyamatban(true);
        const eredmeny = await SendRegistration({
            ...adatok,
            jog_id: Number(adatok.jog_id)
        });
        setMentesFolyamatban(false);

        if (eredmeny.ok) {
            setSiker(eredmeny.uzenet);
            setAdatok(kezdoAdatok);
        }
        else {
            setHiba(eredmeny.uzenet);
        }
    }

    return (
        <div className="container mx-auto flex flex-1 animate-oldal-belep items-center justify-center px-3 py-12 motion-reduce:animate-none">
            <div className="w-full max-w-lg">
                <form onSubmit={regisztracio} noValidate className="rounded-2xl border bg-surface p-6">
                    <h2 className="mb-6 text-center text-3xl font-bold">Új felhasználó</h2>

                    {hiba && (
                        <div className="mb-4 rounded-md border border-red-300 bg-red-100 px-4 py-2 text-sm text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                            {hiba}
                        </div>
                    )}

                    {siker && (
                        <div className="mb-4 rounded-md border border-green-300 bg-green-100 px-4 py-2 text-sm text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
                            {siker}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="vez_nev" className="mb-2 block text-sm">Vezetéknév</label>
                            <input id="vez_nev" name="vez_nev" type="text" className={beviteli} value={adatok.vez_nev} onChange={valtozas} />
                        </div>

                        <div>
                            <label htmlFor="ker_nev" className="mb-2 block text-sm">Keresztnév</label>
                            <input id="ker_nev" name="ker_nev" type="text" className={beviteli} value={adatok.ker_nev} onChange={valtozas} />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="email" className="mb-2 block text-sm">E-mail</label>
                            <input id="email" name="email" type="email" className={beviteli} value={adatok.email} onChange={valtozas} />
                        </div>

                        <div>
                            <label htmlFor="telszam" className="mb-2 block text-sm">Telefonszám</label>
                            <input id="telszam" name="telszam" type="tel" className={beviteli} value={adatok.telszam} onChange={valtozas} />
                        </div>

                        <div>
                            <label htmlFor="vez_eng_id" className="mb-2 block text-sm">Vezetői engedély azonosító</label>
                            <input id="vez_eng_id" name="vez_eng_id" type="text" className={beviteli} value={adatok.vez_eng_id} onChange={valtozas} />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="jog_id" className="mb-2 block text-sm">Szerepkör</label>
                            <select id="jog_id" name="jog_id" className={beviteli} value={adatok.jog_id} onChange={valtozas}>
                                <option value="">Válasszon...</option>
                                {szerepkorok.map((szerepkor) => (
                                    <option key={szerepkor.jog_id} value={szerepkor.jog_id}>{szerepkor.jogkor_megnevezes}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <p className="mt-4 text-sm text-muted">A jelszót a rendszer generálja, és e-mailben küldi el a felhasználónak.</p>

                    <div className="mt-6 flex gap-2">
                        <button
                            type="button"
                            className="w-full cursor-pointer rounded-full border px-3 py-1.5"
                            onClick={() => navigate('/users')}
                        >
                            Mégse
                        </button>
                        <button
                            type="submit"
                            disabled={mentesFolyamatban}
                            className="w-full cursor-pointer rounded-full bg-akcent px-3 py-1.5 text-akcent-szoveg hover:opacity-85 disabled:opacity-50"
                        >
                            {mentesFolyamatban ? "Mentés..." : "Regisztráció"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Registration;
