import { type ReactNode } from "react"
import { Check } from "lucide-react"
import { DropdownMenu } from "radix-ui"
import { StationCover } from "./StationCover"

type Station = { id: string; title: string; image: string; largeimage: string }

type StationMenuProps = {
    stations: Station[]
    currentId: string
    onSelect: (id: string) => void
    children: ReactNode
}

/** Opens on the current station instead of at the top of the list. */
function showCurrent(list: HTMLDivElement | null) {
    if (!list) return
    requestAnimationFrame(() => {
        const current = list.querySelector<HTMLElement>('[data-state="checked"]')
        if (!current) return
        list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2
        current.focus({ preventScroll: true })
    })
}

export function StationMenu({ stations, currentId, onSelect, children }: StationMenuProps) {
    return (
        <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger className="radio-menu-trigger" title="Switch station">{children}</DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content ref={showCurrent} className="radio-menu" side="top" align="start" sideOffset={18} collisionPadding={12}>
                    <DropdownMenu.RadioGroup value={currentId} onValueChange={onSelect}>
                        {stations.map((station) => (
                            <DropdownMenu.RadioItem key={station.id} value={station.id} className="radio-menu-item">
                                <StationCover src={station.image || station.largeimage} title="" />
                                <span>{station.title}</span>
                                <DropdownMenu.ItemIndicator><Check size={16} /></DropdownMenu.ItemIndicator>
                            </DropdownMenu.RadioItem>
                        ))}
                    </DropdownMenu.RadioGroup>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    )
}
