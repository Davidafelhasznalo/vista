import { useState, useEffect } from "react";
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/LoginContext.jsx";
import GetUsers from "../Vehicles/GetUsers";
import GetRoles from "../Registration/GetRoles";
import DeleteUser from "./DeleteUsers";

const Users = () => {
    const { isLogged, isAdmin, user } = useAuth();
    const navigate = useNavigate();
    const [dolgozok, setDolgozok] = useState([]);
    const [szerepkorok, setSzerepkorok] = useState([]);
    const [kereso, setKereso] = useState('');

    const betoltes = async () => {
        const dolgozoAdatok = await GetUsers();
        setDolgozok(dolgozoAdatok || []);
        const szerepkorAdatok = await GetRoles();
        setSzerepkorok(szerepkorAdatok || []);
    }

    useEffect(() => {
        const elsoBetoltes = async () => {
            const dolgozoAdatok = await GetUsers();
            setDolgozok(dolgozoAdatok || []);
            const szerepkorAdatok = await GetRoles();
            setSzerepkorok(szerepkorAdatok || []);
        }
        if (isLogged && isAdmin) {
            elsoBetoltes();
        }
    }, [isLogged, isAdmin]);

    if (!isLogged || !isAdmin) {
        return <Navigate to="/" replace />;
    }

    const szerepkorNev = (jog_id) => {
        const talalt = szerepkorok.find(sz => sz.jog_id == jog_id);
        return talalt ? talalt.jogkor_megnevezes : "---";
    }

    const szerkesztes = () => {
        navigate('/registration'); // átmeneti, a szerkesztő oldal még nincs kész
    }

    // még nem kész
    // const torles = async (dolgozo) => {
    //     const szandekMegerositese = window.confirm(`Biztosan törölni szeretné a következő felhasználót: ${dolgozo.vez_nev} ${dolgozo.ker_nev}?`);
    //     if (szandekMegerositese) {
    //         const sikeres = await DeleteUser(dolgozo.dolgozo_id);
    //         if (sikeres) {
    //             await betoltes();
    //         }
    //         else {
    //             alert("A törlés nem sikerült!");
    //         }
    //     }
    //     else {
    //         alert("A törlési folyamat leállt!");
    //     }
    // }

    const szurt = dolgozok.filter(dolg => {
        const keresett = kereso.trim().toLowerCase();
        const nev = `${dolg.vez_nev} ${dolg.ker_nev}`.toLowerCase();
        return nev.includes(keresett) || (dolg.email || '').toLowerCase().includes(keresett);
    });

    const dolgozokListazasa = () => {
        return (szurt.map((dolgozo) =>
            <tr key={dolgozo.dolgozo_id}>
                <td className="border border-gray-300">{dolgozo.vez_nev} {dolgozo.ker_nev}</td>
                <td className="border border-gray-300">{dolgozo.email}</td>
                <td className="border border-gray-300">{szerepkorNev(dolgozo.jog_id)}</td>
                <td className="border border-gray-300 text-center">
                    <button onClick={szerkesztes}>Szerkeszt</button>
                    {" | "}
                    <button
                        onClick={() => torles(dolgozo)}
                        disabled={user && user.dolgozo_id == dolgozo.dolgozo_id}
                        title={user && user.dolgozo_id == dolgozo.dolgozo_id ? "Saját magát nem törölheti" : ""}
                    >Töröl</button>
                </td>
            </tr>));
    }

    return (
        <div>
            <div className="mx-auto my-4 flex w-3/4 justify-between">
                <input
                    type="text"
                    placeholder="Keresés név / e-mail alapján..."
                    className="w-1/2 border border-gray-400 px-2"
                    value={kereso}
                    onChange={(e) => setKereso(e.target.value)}
                />
                <button onClick={() => navigate('/registration')}>+ Új felhasználó</button>
            </div>
            <table className="table-auto border-separate border border-gray-400 w-3/4 margin mx-auto">
                <thead>
                    <tr>
                        <th className="border border-gray-300">Név</th>
                        <th className="border border-gray-300">E-mail</th>
                        <th className="border border-gray-300">Szerepkör</th>
                        <th className="border border-gray-300">Művelet</th>
                    </tr>
                </thead>
                <tbody>
                    {dolgozokListazasa()}
                </tbody>
            </table>
        </div>
    );
}

export default Users;