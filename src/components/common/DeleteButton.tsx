import { useState } from 'react';
import { Button, Modal, Spinner } from 'react-bootstrap';
import type { ComponentProps } from 'react';
import CancelButton from './CancelButton';

interface DeleteButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick'> {
    onDelete: () => void | Promise<void>;
    title?: string;
    message?: string;
    confirmLabel?: string;
}

export default function DeleteButton({
    onDelete,
    title = 'Confirm Delete',
    message = 'Are you sure you want to delete this item?',
    confirmLabel = 'Delete',
    variant = 'outline-danger',
    size = 'sm',
    children = 'Delete',
    disabled,
    ...props
}: DeleteButtonProps) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    async function handleConfirmDelete() {
        setSubmitting(true);
        try {
            await onDelete();
            setShowConfirm(false);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <Button
                variant={variant}
                size={size}
                disabled={disabled || submitting}
                onClick={() => setShowConfirm(true)}
                {...props}
            >
                {children}
            </Button>

            <Modal show={showConfirm} onHide={() => !submitting && setShowConfirm(false)} backdrop="static" centered>
                <Modal.Header closeButton={!submitting}>
                    <Modal.Title>{title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>{message}</Modal.Body>
                <Modal.Footer>
                    <CancelButton
                        onCancel={() => setShowConfirm(false)}
                        hasUnsavedChanges={false}
                        disabled={submitting}
                    />
                    <Button variant="danger" onClick={() => void handleConfirmDelete()} disabled={submitting}>
                        {submitting ? <><Spinner animation="border" size="sm" className="me-2" />Deleting...</> : confirmLabel}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}
