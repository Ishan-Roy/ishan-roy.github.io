import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { orders } from "@/content/site";
import { isStill } from "@/motion/motion";
import { AT, ORDER_TAGS } from "@/scene/layouts";
import { tags, type Tag as Label } from "@/scene/stage";
import { restingPlace } from "@/scene/story";
import { Chapter, Steps } from "./Chapter";

function Tag({ text, p }: { text: string; p: Label["p"] }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tag = { el: el.current!, step: AT.sorted, p };
    tags.add(tag);
    return () => void tags.delete(tag);
  }, [p]);
  return (
    <span ref={el} className="tag">
      {text}
    </span>
  );
}

/** Logistics: 303 orders, one block each, sorted by whether they arrived on time. */
export function Orders() {
  const go = (turn: number) => scrollTo({ top: restingPlace("orders", turn), behavior: isStill() ? "auto" : "smooth" });
  return (
    <Chapter
      name="orders"
      id="orders"
      role={orders.role}
      title={orders.title}
      line={orders.line} skills={orders.skills}
      over={
        <>
          <Tag text={orders.fine} p={ORDER_TAGS.fine} />
          <Tag text={orders.late} p={ORDER_TAGS.late} />
        </>
      }
    >
      <Steps list={orders.steps} />
      <div className="either">
        <Button variant="outline" onClick={() => go(1)}>
          {orders.sort}
        </Button>
        <Button variant="outline" onClick={() => go(0)}>
          {orders.mix}
        </Button>
      </div>
    </Chapter>
  );
}
