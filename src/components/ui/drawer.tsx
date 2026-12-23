import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "cn"

/** shadcn's Base UI drawer, cut down to the one kind this site uses: up from the bottom, swiped away downwards. */
const Drawer = DrawerPrimitive.Root
const DrawerTrigger = DrawerPrimitive.Trigger
const DrawerClose = DrawerPrimitive.Close
const DrawerTitle = DrawerPrimitive.Title

function DrawerContent({ className, children, ...props }: DrawerPrimitive.Popup.Props) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop className="drawer__shade" />
      <DrawerPrimitive.Viewport className="drawer__view">
        <DrawerPrimitive.Popup data-slot="drawer-popup" className={cn("drawer", className)} {...props}>
          <DrawerPrimitive.Content className="drawer__in">{children}</DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

export { Drawer, DrawerTrigger, DrawerClose, DrawerTitle, DrawerContent }
