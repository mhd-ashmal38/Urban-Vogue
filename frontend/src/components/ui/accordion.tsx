import type { ReactNode } from "react"
import { Accordion as Primitive } from "radix-ui"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionItem {
  value: string
  title: string
  content: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  /** Item open on first render, e.g. "description". */
  defaultValue?: string
  className?: string
}

/** One section open at a time; 56px headers with +/− and hairline dividers. */
function Accordion({ items, defaultValue, className }: AccordionProps) {
  return (
    <Primitive.Root type="single" collapsible defaultValue={defaultValue} className={className}>
      {items.map((item) => (
        <Primitive.Item key={item.value} value={item.value} className="border-b border-border-200">
          <Primitive.Header className="m-0">
            <Primitive.Trigger className="group flex min-h-14 w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-left text-[15px] leading-[22px] font-bold text-ink-900">
              {item.title}
              <Plus aria-hidden="true" strokeWidth={1.75} className="size-[18px] group-data-[state=open]:hidden" />
              <Minus aria-hidden="true" strokeWidth={1.75} className="hidden size-[18px] group-data-[state=open]:block" />
            </Primitive.Trigger>
          </Primitive.Header>
          <Primitive.Content className={cn("pb-5 text-base text-ink-600")}>{item.content}</Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  )
}

export { Accordion }
export type { AccordionItem, AccordionProps }
