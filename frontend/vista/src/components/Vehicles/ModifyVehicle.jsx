import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GetVehicle from './GetVehicle';

const ModifyVehicle = () => {
    const { id } = useParams();
    const [jarmuAdatok, setJarmuAdatok] = useState(null);
    
    useEffect(() => {
        const betoltes = async () => {
            const jarmu = await GetVehicle(id);
            setJarmuAdatok(jarmu);
            console.log(jarmu);
        } 
        betoltes();
    }, []);

    return (
        <h1>{id}</h1>
    );
}

export default ModifyVehicle;
