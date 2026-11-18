import { Container, Form } from "react-bootstrap";

type SpotifyPopupProps = {
    open: boolean;
    onCancel: () => void;
    onAction: () => void;
    title: string | undefined;
    actionBtnLabel: string | undefined;
    body: string | undefined;
    placeHolder: string | undefined;
};

export default function SpotifyPopup({ 
    open, 
    onCancel, onAction, 
    title, actionBtnLabel, body, placeHolder} : SpotifyPopupProps) {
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
            <p>
                {body}
            </p>
            <Container className="input-container">
                <Form.Control 
                    type="search"
                    placeholder={placeHolder}
                />
            </Container>
            <div className="buttons">
                <button onClick={onCancel}> Cancel</button>
                <button className="cancel-btn" onClick={onAction}> {actionBtnLabel} </button>
            </div>
        </div>
    </div>
);
}