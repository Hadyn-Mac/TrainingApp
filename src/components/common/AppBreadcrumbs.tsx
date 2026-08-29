import { Breadcrumb } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export default function AppBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <Breadcrumb className="app-breadcrumbs mb-3">
      {items.map((item, index) => {
        const active = index === items.length - 1 || !item.to;
        return (
          <Breadcrumb.Item
            key={`${item.label}-${index}`}
            active={active}
            linkAs={active ? undefined : Link}
            linkProps={active ? undefined : { to: item.to }}
          >
            {item.label}
          </Breadcrumb.Item>
        );
      })}
    </Breadcrumb>
  );
}
