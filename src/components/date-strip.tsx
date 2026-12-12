"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "./icons";
import type { buildDateStrip } from "@/lib/format";

export type Days = ReturnType<typeof buildDateStrip>;

export function DateStrip({ days, filter }: { days: Days; filter: string }) {
  const router = useRouter();
  const center = Math.floor(days.length / 2);
  const href = (date: string) => "/?date=" + date + (filter === "all" ? "" : "&filter=" + filter);
  return (
    <div className="dates" role="group" aria-label="Choose date">
      <Link
        href={href(days[center - 1].param)}
        prefetch={false}
        scroll={false}
        aria-label="Previous day"
      >
        <ChevronLeftIcon size={17} />
      </Link>
      {days.map((day, i) => (
        <Link
          key={day.param}
          href={href(day.param)}
          prefetch={false}
          scroll={false}
          className={i === 0 || i === days.length - 1 ? "outer-day" : ""}
          aria-current={i === center ? "date" : undefined}
        >
          <small>{day.isToday ? "Today" : day.weekday}</small>
          <b>
            {day.day} {day.month}
          </b>
        </Link>
      ))}
      <Link href={href(days[center + 1].param)} prefetch={false} scroll={false} aria-label="Next day">
        <ChevronRightIcon size={17} />
      </Link>
      <label title="Select date">
        <CalendarIcon size={18} />
        <input
          type="date"
          value={days[center].iso}
          aria-label="Select date"
          onClick={(e) => {
            if (e.currentTarget.showPicker) {
              e.preventDefault();
              e.currentTarget.showPicker();
            }
          }}
          onChange={(e) => {
            if (e.target.value) router.push(href(e.target.value.replaceAll("-", "")), { scroll: false });
          }}
        />
      </label>
    </div>
  );
}
