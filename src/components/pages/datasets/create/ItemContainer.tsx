import { ComponentType, Dispatch, ReactNode, SetStateAction } from 'react';

export interface AdderProps<T> {
  items: T[];
  setItems: Dispatch<SetStateAction<T[]>>;
}

interface ItemContainerProps<T> {
  title: string;
  items: T[];
  setItems?: Dispatch<SetStateAction<T[]>>;
  Adder?: ComponentType<AdderProps<T>>;
  renderItems: (item: T) => ReactNode;
  error: boolean;
  errorDetails?: string;
  itemLabel?: string;
  deleteLabel?: string;
  readOnly?: boolean;
}

export default function ItemContainer<T>({
  title,
  items,
  setItems,
  Adder,
  renderItems,
  error,
  errorDetails,
  itemLabel = 'Name',
  deleteLabel = 'Delete',
  readOnly = false,
}: ItemContainerProps<T>) {
  function removeByIndex(target: number) {
    if (!setItems) return;
    setItems((prev) => prev.filter((item, index) => index !== target));
  }

  const baseClasses = 'flex flex-col rounded-2xl p-6 gap-5 ';
  const normalBorders = 'border border-input';
  const errorBorders = 'border border-destructive';
  const canRenderAdder = !readOnly && !!Adder && !!setItems;

  return (
    <div className="flex flex-col">
      <div
        className={
          error ? baseClasses + errorBorders : baseClasses + normalBorders
        }
      >
        <p className="font-semibold bg-muted rounded-t-2xl -mx-6 -mt-6 px-6 py-5">
          {title}
        </p>

        {canRenderAdder ? (
          <div className="ml-auto">
            <Adder items={items} setItems={setItems!} />
          </div>
        ) : null}

        <div className="flex flex-col gap-4 px-1">
          <div className="flex font-bold px-2">
            <p>{itemLabel}</p>
            {!readOnly ? <p className="ml-auto">{deleteLabel}</p> : null}
          </div>

          <div className="flex flex-col">
            {items.map((item, index) => (
              <div
                key={index}
                className={
                  index % 2 === 0
                    ? 'bg-accent px-3 py-2 rounded-md flex'
                    : 'px-3 py-3 rounded-md flex'
                }
              >
                {renderItems(item)}
                {!readOnly ? (
                  <button
                    type="button"
                    aria-label={`Delete ${title} item ${index + 1}`}
                    className="ml-auto pr-4 cursor-pointer"
                    onClick={() => removeByIndex(index)}
                  >
                    x
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
      {error && errorDetails ? (
        <p className="text-destructive text-sm">{errorDetails}</p>
      ) : null}
    </div>
  );
}
