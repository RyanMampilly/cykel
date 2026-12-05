import { EmptyState, Icon } from "../components";

export default function CommunityPage() {
  return (
    <>
      <section className="screen-heading">
        <p className="eyebrow">BETTER TOGETHER</p>
        <h1>Community</h1>
        <p>Local journeys can add up to citywide change.</p>
      </section>
      <EmptyState
        icon="community"
        title="No community data yet"
        description="City totals and group challenges will appear when a community data source is connected. Your location is not shared from this frontend."
      />
      <div className="community-note"><Icon name="leaf" size={18} /><p>Individual journeys stay on this device during this preview.</p></div>
    </>
  );
}
