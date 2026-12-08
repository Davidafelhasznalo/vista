import { useState } from "react";

let hatterDesign = "fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4";
let dobozDesign = "bg-white rounded-lg shadow-xl p-6 w-full max-w-md";
let cimDesign = "text-lg font-bold mb-2";
let uzenetDesign = "text-gray-600 mb-6";
let gombSorDesign = "flex justify-end gap-2";
let megseGombDesign = "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300 rounded-md px-4 py-2 font-medium transition duration-200";
let megerositesGombDesign = "bg-gray-800 hover:bg-gray-700 text-white rounded-md px-4 py-2 font-medium transition duration-200";
let veszelyesGombDesign = "bg-red-600 hover:bg-red-700 text-white rounded-md px-4 py-2 font-medium transition duration-200";

const ConfirmModal = ({ isOpen, title, message, confirmText = "Megerősítés", cancelText = "Mégse", danger = false, onAnswer }) => {
    if (!isOpen) return null;

    return (
        <div className={hatterDesign}>
            <div className={dobozDesign}>
                {title && <h2 className={cimDesign}>{title}</h2>}
                <p className={uzenetDesign}>{message}</p>
                <div className={gombSorDesign}>
                    <button onClick={() => onAnswer(false)} className={megseGombDesign}>{cancelText}</button>
                    <button onClick={() => onAnswer(true)} className={danger ? veszelyesGombDesign : megerositesGombDesign}>{confirmText}</button>
                </div>
            </div>
        </div>
    );
};

export const useConfirm = () => {
    const [kerdes, setKerdes] = useState(null);

    const megerosites = (beallitasok = {}) => {
        return new Promise((resolve) => {
            setKerdes({ ...beallitasok, resolve });
        });
    };

    const valaszKezelese = (valasz) => {
        kerdes.resolve(valasz);
        setKerdes(null);
    };

    const dialogus = (
        <ConfirmModal
            isOpen={kerdes !== null}
            title={kerdes?.title}
            message={kerdes?.message}
            confirmText={kerdes?.confirmText}
            cancelText={kerdes?.cancelText}
            danger={kerdes?.danger}
            onAnswer={valaszKezelese}
        />
    );

    return [dialogus, megerosites];
};

export default ConfirmModal;
