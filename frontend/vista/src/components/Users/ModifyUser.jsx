import { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/LoginContext.jsx';
import GetUser from './GetUser';
import GetRoles from '../Registration/GetRoles';
import GetLicenseCategories from './GetLicenseCategories';
import SendModifiedUser from './SendModifiedUser';

const beviteli = 'block w-full rounded-md border bg-bg px-3 py-2';

const ModifyUser = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isLogged, isAdmin, user } = useAuth();
    const [dolgozoAdatok, setDolgozoAdatok] = useState(null);
    const [szerepkorok, setSzerepkorok] = useState([]);
    const [kategoriak, setKategoriak] = useState([]);
    const [betoltve, setBetoltve] = useState(false);
    const [ujJogositvany, setUjJogositvany] = useState(false);
    const [katId, setKatId] = useState('');
    const [lejarDatum, setLejarDatum] = useState('');
    const maiDatum = new Date().toLocaleDateString('sv-SE');

    useEffect(() => {
        const betoltes = async () => {
            const dolgozo = await GetUser(id);
            setDolgozoAdatok(dolgozo);
            const szerepkorAdatok = await GetRoles();
            setSzerepkorok(szerepkorAdatok || []);
            const kategoriaAdatok = await GetLicenseCategories();
            setKategoriak(kategoriaAdatok || []);
            setBetoltve(true);
        }
        if (isLogged && isAdmin) {
            betoltes();
        }
    }, [id, isLogged, isAdmin]);

    if (!isLogged || !isAdmin) {
        return <Navigate to="/" replace />;
    }

    if (!betoltve) {
        return <p className="py-12 text-center">Betöltés...</p>;
    }

    if (!dolgozoAdatok) {
        return <p className="py-12 text-center">A felhasználó nem található!</p>;
    }

    const adatMentes = async (e) => {
        e.preventDefault();
        const eredmeny = await SendModifiedUser({
            ...dolgozoAdatok,
            uj_jogositvany: ujJogositvany ? { kat_id: katId, lejar_datum: lejarDatum } : null
        });
        if (eredmeny.ok) {
            navigate('/users');
        }
        else {
            alert(eredmeny.uzenet);
        }
    }

    return (
        <div className="mx-auto w-full max-w-2xl px-4 py-6">
            <h1 className="mb-4 text-2xl font-bold">Felhasználó szerkesztése</h1>
            <form onSubmit={adatMentes} className="rounded-2xl border bg-surface p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label>
                        Vezetéknév:
                        <input
                            type="text"
                            className={beviteli}
                            required
                            value={dolgozoAdatok.vez_nev || ''}
                            onChange={(e) => setDolgozoAdatok({...dolgozoAdatok, vez_nev: e.target.value})}
                        />
                    </label>
                    <label>
                        Keresztnév:
                        <input
                            type="text"
                            className={beviteli}
                            required
                            value={dolgozoAdatok.ker_nev || ''}
                            onChange={(e) => setDolgozoAdatok({...dolgozoAdatok, ker_nev: e.target.value})}
                        />
                    </label>
                    <label>
                        E-mail:
                        <input
                            type="email"
                            className={beviteli}
                            required
                            value={dolgozoAdatok.email || ''}
                            onChange={(e) => setDolgozoAdatok({...dolgozoAdatok, email: e.target.value})}
                        />
                    </label>
                    <label>
                        Telefonszám:
                        <input
                            type="text"
                            className={beviteli}
                            required
                            value={dolgozoAdatok.telszam || ''}
                            onChange={(e) => setDolgozoAdatok({...dolgozoAdatok, telszam: e.target.value})}
                        />
                    </label>
                    <label className="sm:col-span-2">
                        Szerepkör:
                        <select
                            className={beviteli}
                            value={dolgozoAdatok.jog_id}
                            disabled={user && user.dolgozo_id == id}
                            onChange={(e) => setDolgozoAdatok({...dolgozoAdatok, jog_id: e.target.value})}
                        >
                            {szerepkorok.map((szerepkor) => <option key={szerepkor.jog_id} value={szerepkor.jog_id}>{szerepkor.jogkor_megnevezes}</option>)}
                        </select>
                    </label>
                </div>

                <h2 className="mb-2 mt-6 text-lg font-bold">Jogosítvány</h2>
                <p className="mb-3">
                    {dolgozoAdatok.kategoria
                        ? `Jelenlegi: ${dolgozoAdatok.kategoria} – ${dolgozoAdatok.megnevezes}, lejár: ${dolgozoAdatok.lejar_datum}`
                        : "Nincs rögzített jogosítvány."}
                </p>
                <label className="block">
                    <input
                        type="checkbox"
                        className="mr-2"
                        checked={ujJogositvany}
                        onChange={(e) => setUjJogositvany(e.target.checked)}
                    />
                    Új jogosítvány hozzáadása
                </label>
                {ujJogositvany && (
                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label>
                            Kategória:
                            <select className={beviteli} required value={katId} onChange={(e) => setKatId(e.target.value)}>
                                <option value="">Válasszon...</option>
                                {kategoriak.map((kategoria) => <option key={kategoria.kat_id} value={kategoria.kat_id}>{kategoria.kategoria} – {kategoria.megnevezes}</option>)}
                            </select>
                        </label>
                        <label>
                            Lejárati dátum:
                            <input
                                type="date"
                                className={beviteli}
                                required
                                min={maiDatum}
                                value={lejarDatum}
                                onChange={(e) => setLejarDatum(e.target.value)}
                            />
                        </label>
                    </div>
                )}

                <div className="mt-6 flex justify-end gap-2">
                    <button type="button" className="cursor-pointer rounded-full border px-4 py-1.5 text-sm" onClick={() => navigate('/users')}>Mégse</button>
                    <button type="submit" className="cursor-pointer rounded-full bg-akcent px-4 py-1.5 text-sm text-akcent-szoveg">Mentés</button>
                </div>
            </form>
        </div>
    );
}

export default ModifyUser;