import { Button } from 'react-bootstrap';
import type { ComponentProps } from 'react';

interface CancelButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick'> {
    onCancel: () => void;
    hasUnsavedChanges?: boolean;
    label?: string;
}

export default function CancelButton({
    onCancel,
    hasUnsavedChanges = true,
    label = 'Cancel',
    variant = 'secondary',
    ...props
}: CancelButtonProps) {
    function handleClick() {
        if (hasUnsavedChanges) {
            if (window.confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
                onCancel();
            }
        } else {
            onCancel();
        }
    }

    return (
        <Button variant={variant} onClick={handleClick} {...props}>
            {label}
        </Button>
    );
}
