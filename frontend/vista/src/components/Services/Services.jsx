// az adatbazis a szerviz tablaban nem tarolja a km-t és a szerviztipust!!!

import { useState, useEffect, useMemo } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/LoginContext.jsx";
import GetVehicles from "../Vehicles/GetVehicles";
import GetServices from "../Vehicles/GetServices";

const beviteli = "block w-full rounded-md border bg-bg px-3 py-2 focus:border-akcent focus:outline-none focus:ring-2 focus:ring-akcent/25";
const dobozDesign = "rounded-2xl border bg-surface p-4 sm:p-6";
const cimDesign = "mb-3 text-lg font-bold";
const szerkesztesGombDesign = "cursor-pointer rounded-full border px-3 py-1 text-sm hover:bg-surface-alt";
const torlesGombDesign = "cursor-pointer rounded-full border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950";
const kartyaStilus = {
    lejart: "border-red-300 bg-red-100 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
    hamarosan: "border-yellow-300 bg-yellow-100 text-yellow-900 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-300"
};

const kezdoUrlap = {
    jarmu_id: "",
    datum: "",
    tipus: "",
    km: "",
    koltseg: ""
};

const FIGYELMEZTETES_NAP = 30;

const Services = () => {
    const { isLogged } = useAuth();
    const [jarmuvek, setJarmuvek] = useState([]);
    const [szervizek, setSzervizek] = useState([]);
    const [urlap, setUrlap] = useState(kezdoUrlap);

    useEffect(() => {
        const betoltes = async () => {
            const jarmuAdatok = await GetVehicles();
            setJarmuvek(jarmuAdatok || []);
            const szervizAdatok = await GetServices();
            setSzervizek(szervizAdatok || []);
        };
        if (isLogged) {
            betoltes();
        }
    }, [isLogged]);

    const esedekesSzervizek = useMemo(() => {
        const ma = new Date();
        ma.setHours(0, 0, 0, 0);

        return jarmuvek
            .map((jarmu) => {
                const lejarat = new Date(jarmu.muszaki_lejarat);
                const napokHatra = Math.round((lejarat - ma) / (1000 * 60 * 60 * 24));
                return { jarmu, napokHatra };
            })
            .filter(({ napokHatra }) => napokHatra <= FIGYELMEZTETES_NAP)
            .sort((a, b) => a.napokHatra - b.napokHatra);
    }, [jarmuvek]);

    const rendszamKeresese = (jarmu_id) => {
        const jarmu = jarmuvek.find((j) => j.jarmu_id == jarmu_id);
        return jarmu ? jarmu.rendszama : "---";
    }

    const forintFormazas = (osszeg) => `${Number(osszeg).toLocaleString("hu-HU")} Ft`;

    if (!isLogged) {
        return <Navigate to="/login" replace />;
    }

    const valtozas = (e) => {
        setUrlap({ ...urlap, [e.target.name]: e.target.value });
    }

    const mentes = (e) => {
        e.preventDefault();
        console.log("Új szervizbejegyzés:", urlap);
    }

    const esedekesSzoveg = (napokHatra) => {
        if (napokHatra < 0) {
            return "Műszaki vizsga: lejárt";
        }
        return `Műszaki vizsga: ${napokHatra} napon belül`;
    }

    const muveletGombok = () => (
        <div className="flex items-center justify-center gap-2">
            <button type="button" className={szerkesztesGombDesign}>Szerkeszt</button>
            <button type="button" className={torlesGombDesign}>Töröl</button>
        </div>
    );

    const szervizKartya = (szerviz) => (
        <div key={szerviz.szerviz_id} className="mb-3 rounded-xl border bg-surface p-4">
            <div className="flex items-baseline justify-between gap-2">
                <div className="text-lg font-bold">{rendszamKeresese(szerviz.jarmu_id)}</div>
                <div className="text-sm text-muted">{szerviz.jav_kezd_datum}</div>
            </div>
            <div>{szerviz.javitott}</div>
            <div>Km: ---</div>
            <div>Költség: {forintFormazas(szerviz.javitas_ar)}</div>
            <div className="mt-3">{muveletGombok()}</div>
        </div>
    );

    return (
        <div className="mx-auto flex w-full max-w-6xl animate-oldal-belep flex-col gap-6 px-4 py-6 motion-reduce:animate-none">
            <h1 className="text-3xl font-bold">Szerviz és karbantartás</h1>

            <section className={dobozDesign}>
                <h2 className={cimDesign}>Új szervizbejegyzés</h2>
                <form onSubmit={mentes}>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <label htmlFor="jarmu_id" className="mb-2 block text-sm">Jármű</label>
                            <select id="jarmu_id" name="jarmu_id" className={beviteli} value={urlap.jarmu_id} onChange={valtozas}>
                                <option value="">Válasszon...</option>
                                {jarmuvek.map((jarmu) => (
                                    <option key={jarmu.jarmu_id} value={jarmu.jarmu_id}>{jarmu.rendszama}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="datum" className="mb-2 block text-sm">Dátum</label>
                            <input id="datum" type="date" name="datum" className={beviteli} value={urlap.datum} onChange={valtozas} />
                        </div>
                        <div>
                            <label htmlFor="tipus" className="mb-2 block text-sm">Szerviz típusa (olajcsere, vizsga...)</label>
                            <input id="tipus" type="text" name="tipus" className={beviteli} value={urlap.tipus} onChange={valtozas} />
                        </div>
                        <div>
                            <label htmlFor="km" className="mb-2 block text-sm">Km óraállás</label>
                            <input id="km" type="number" name="km" min="0" className={beviteli} value={urlap.km} onChange={valtozas} />
                        </div>
                        <div>
                            <label htmlFor="koltseg" className="mb-2 block text-sm">Költség (Ft)</label>
                            <input id="koltseg" type="number" name="koltseg" min="0" className={beviteli} value={urlap.koltseg} onChange={valtozas} />
                        </div>
                        <div className="flex items-end">
                            <button
                                type="submit"
                                className="w-full cursor-pointer rounded-full bg-akcent px-3 py-2 text-akcent-szoveg hover:opacity-85"
                            >
                                Mentés
                            </button>
                        </div>
                    </div>
                </form>
            </section>

            <section>
                <h2 className={cimDesign}>Esedékes szervizek</h2>
                {esedekesSzervizek.length === 0 ? (
                    <p className="text-muted">Nincs esedékes szerviz.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {esedekesSzervizek.map(({ jarmu, napokHatra }) => (
                            <div
                                key={jarmu.jarmu_id}
                                className={`rounded-xl border p-4 text-center ${napokHatra < 0 ? kartyaStilus.lejart : kartyaStilus.hamarosan}`}
                            >
                                <div className="font-bold">{jarmu.rendszama}</div>
                                <div className="text-sm">{esedekesSzoveg(napokHatra)}</div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* SZERVIZELÉSI ELŐZMÉNYEK */}
            <section>
                <h2 className={cimDesign}>Szervizelési előzmények</h2>

                <div className="hidden overflow-x-auto rounded-xl border bg-surface md:block">
                    <table className="w-full table-auto">
                        <thead className="bg-surface-alt">
                            <tr>
                                <th className="px-4 py-2 text-left">Dátum</th>
                                <th className="px-4 py-2 text-left">Jármű</th>
                                <th className="px-4 py-2 text-left">Típus</th>
                                <th className="px-4 py-2 text-right">Km</th>
                                <th className="px-4 py-2 text-right">Költség</th>
                                <th className="px-4 py-2">Művelet</th>
                            </tr>
                        </thead>
                        <tbody>
                            {szervizek.map((szerviz) => (
                                <tr key={szerviz.szerviz_id}>
                                    <td className="border-t px-4 py-2">{szerviz.jav_kezd_datum}</td>
                                    <td className="border-t px-4 py-2">{rendszamKeresese(szerviz.jarmu_id)}</td>
                                    <td className="border-t px-4 py-2">{szerviz.javitott}</td>
                                    <td className="border-t px-4 py-2 text-right">---</td>
                                    <td className="border-t px-4 py-2 text-right whitespace-nowrap">{forintFormazas(szerviz.javitas_ar)}</td>
                                    <td className="border-t px-4 py-2">{muveletGombok()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="block md:hidden">
                    {szervizek.map(szervizKartya)}
                </div>
            </section>
        </div>
    );
}

export default Services;
