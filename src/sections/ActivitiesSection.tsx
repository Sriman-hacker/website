import { AccordionItem } from '../components/layout/ExplorerWidgets';
import { Section } from '../components/layout/Section';
import { MagneticButton, SplitHeading } from '../components/motion/SplitText';
import { ACTIVITY_GROUPS, PARTICIPATED_PROGRAMMES } from '../data/activities';

export function ActivitiesSection() {
  return (
    <Section id="activities" tone="light" className="activities">
      <SplitHeading id="activities-title" lines={['Workshops,', 'FDPs & Credentials.']} />
      <p style={{ color: 'var(--soft)', marginTop: 18, maxWidth: '64ch' }}>
        {PARTICIPATED_PROGRAMMES.length} verified seminars, conferences, workshops, webinars and
        FDPs listed from detailed records, plus technical certifications and professional membership.
      </p>

      <ul className="acc-list">
        {ACTIVITY_GROUPS.map((group) => (
          <AccordionItem key={group.category} title={group.category} aside={group.items.length}>
            <ul className="entries">
              {group.items.map((item) => (
                <li key={`${item.title}-${item.date ?? ''}`}>
                  <strong>{item.title}</strong>
                  {item.organiser && <span>{item.organiser}</span>}
                  {item.date && <span className="entries__when">{item.date}</span>}
                  {item.details && <p>{item.details}</p>}
                </li>
              ))}
            </ul>
          </AccordionItem>
        ))}
      </ul>

      <MagneticButton to="/archive">Search the academic archive</MagneticButton>
    </Section>
  );
}
