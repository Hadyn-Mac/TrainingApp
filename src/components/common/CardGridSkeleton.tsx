import { Card, Col, Placeholder, Row } from 'react-bootstrap';

interface CardGridSkeletonProps {
  count?: number;
}

export default function CardGridSkeleton({ count = 4 }: CardGridSkeletonProps) {
  return (
    <Row className="g-4" aria-label="Loading content">
      {Array.from({ length: count }, (_, index) => (
        <Col key={index} xl={3} lg={4} sm={6} xs={12}>
          <Card className="h-100 p-3 skeleton-card">
            <Card.Body>
              <Placeholder animation="glow">
                <Placeholder xs={7} size="lg" />
                <Placeholder xs={4} className="d-block mt-3" />
                <Placeholder xs={12} className="d-block mt-4" />
                <Placeholder xs={8} className="d-block mt-2" />
              </Placeholder>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
