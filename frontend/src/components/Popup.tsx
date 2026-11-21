import { useState } from "react";
import { Container, Form } from "react-bootstrap";

type SpotifyPopupProps = {
    open: boolean;
    onCancel: () => void;
    onAction: (nameOrId: string) => void;
    title: string | undefined;
    actionBtnLabel: string | undefined;
    body: string | undefined;
    placeHolder: string | undefined;
};

export default function SpotifyPopup({ 
    open, 
    onCancel, onAction, 
    title, actionBtnLabel, body, placeHolder} : SpotifyPopupProps) {

    const [nameOrId, setNameOrId] = useState("");
    const disabled = nameOrId === "";

    if (!open) return null;

    return (
        <div
        className="popup"
        onClick={onCancel}
        >
            <div
                className="popup-container"
                onClick={(e) => e.stopPropagation()}
            >
                <h2>{title}</h2>
                <p>{body}</p>
                <Container className="input-container">
                    <Form.Control 
                        type="search"
                        placeholder={placeHolder}
                        value={nameOrId}
                        onChange={(e) => setNameOrId(e.target.value)}
                        required={true}
                    />
                </Container>
                <div className="buttons">
                    <button className="cancel-btn" onClick={onCancel}> Cancel</button>
                    <button disabled={disabled} onClick={() => onAction(nameOrId)}> {actionBtnLabel} </button>
                </div>
            </div>
        </div>
    );
}