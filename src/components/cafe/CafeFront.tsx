import { CAFE_NAME } from "./name"
import "./cafe.css"

/* Name sign and door, positioned in the pixels of backgrounds/1.gif (1440 x 800). */
export function CafeFront({ onEnter }: { onEnter: () => void }) {
    return (
        <div className="cafe-front">
            <div className="cafe-front-picture">
                <h1 className="cafe-front-name">{CAFE_NAME}</h1>
                <button type="button" className="cafe-door" onClick={onEnter} aria-label={"Enter " + CAFE_NAME}>
                    <span className="cafe-door-light" />
                    <span className="cafe-label">Come in</span>
                </button>
            </div>
        </div>
    )
}
