import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { IEvent } from "@/database";
import { cacheLife } from "next/cache";
import { events as staticEvents } from "@/lib/constants";

const Page = async () => {
  "use cache";
  cacheLife("hours");

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL?.startsWith("http")
    ? process.env.NEXT_PUBLIC_BASE_URL
    : `https://${process.env.NEXT_PUBLIC_BASE_URL}`;

  const response = await fetch(`${BASE_URL}/api/events`);
  const { events } = (await response.json()) as { events: IEvent[] };

  return (
    <section>
      <h1 className="text-center">
        {" "}
        The Hub for Every Dev <br /> Event You Can't Miss.
      </h1>
      <p className="text-center mt-5">
        Hackhathons,Meetups,and Conferences,All in One Place.
      </p>
      <ExploreBtn />

      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>
        <ul className="events">
          {events &&
            events.length > 0 &&
            events.map((event) => (
              <li className="list-none" key={event.title}>
                <EventCard {...event} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
};
export default Page;
