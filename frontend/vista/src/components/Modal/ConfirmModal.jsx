const ConfirmModal = ({ cim, children, onConfirm, onCancel }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onCancel}>
            <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl border bg-surface p-6" onClick={(e) => e.stopPropagation()}>
                <h2 className="mb-2 text-xl font-bold">{cim}</h2>
                <div className="mb-4 text-sm">{children}</div>
                <div className="flex justify-end gap-2">
                    <button className="cursor-pointer rounded-full border px-4 py-1.5 text-sm" onClick={onCancel}>Mégse</button>
                    <button className="cursor-pointer rounded-full bg-red-600 px-4 py-1.5 text-sm text-white" onClick={onConfirm}>Törlés</button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;