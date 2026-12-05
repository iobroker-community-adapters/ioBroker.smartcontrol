import React from 'react';
import { TextField } from '@mui/material';

// Tippen bleibt lokal; Config erst nach Pause oder Verlassen des Feldes.
// Warum: schreibt man bei jedem Buchstaben native, rendert jsonConfig neu und der Cursor springt.
export default function StickyTextField(props: {
    value: string;
    onCommit: (value: string) => void;
    label?: string;
    fullWidth?: boolean;
    multiline?: boolean;
    size?: 'small' | 'medium';
    type?: string;
    variant?: 'standard' | 'outlined' | 'filled';
    placeholder?: string;
    helperText?: React.ReactNode;
}): React.JSX.Element {
    const { value, onCommit, ...rest } = props;
    const [local, setLocal] = React.useState(value);
    const focused = React.useRef(false);
    const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const localRef = React.useRef(local);
    const onCommitRef = React.useRef(onCommit);
    localRef.current = local;
    onCommitRef.current = onCommit;

    React.useEffect(() => {
        if (!focused.current) {
            setLocal(value);
        }
    }, [value]);

    React.useEffect(
        () => () => {
            if (timer.current) {
                clearTimeout(timer.current);
            }
            if (focused.current) {
                onCommitRef.current(localRef.current);
            }
        },
        [],
    );

    const schedule = (next: string): void => {
        if (timer.current) {
            clearTimeout(timer.current);
        }
        timer.current = setTimeout(() => onCommitRef.current(next), 400);
    };

    return (
        <TextField
            {...rest}
            value={local}
            onClick={e => e.stopPropagation()}
            onFocus={() => {
                focused.current = true;
            }}
            onChange={e => {
                const next = e.target.value;
                setLocal(next);
                schedule(next);
            }}
            onBlur={() => {
                focused.current = false;
                if (timer.current) {
                    clearTimeout(timer.current);
                    timer.current = null;
                }
                onCommit(local);
            }}
        />
    );
}
