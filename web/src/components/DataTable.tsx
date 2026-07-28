'use client';

export function DataTable({
  columns,
  data,
  onEdit,
  onDelete,
  actions = true,
}: {
  columns: { key: string; label: string; render?: (row: any) => React.ReactNode }[];
  data: any[];
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
  actions?: boolean;
}) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-gray-500">لا توجد بيانات بعد.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-gray-50 text-gray-600">
            {columns.map((col) => (
              <th key={col.key} className="p-3 text-start font-medium">{col.label}</th>
            ))}
            {actions && <th className="p-3 text-start font-medium">إجراءات</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id ?? i} className="border-b last:border-0 hover:bg-gray-50">
              {columns.map((col) => (
                <td key={col.key} className="p-3">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
              {actions && (
                <td className="p-3">
                  <div className="flex gap-2">
                    {onEdit && (
                      <button onClick={() => onEdit(row)} className="text-blue-600 hover:underline">تعديل</button>
                    )}
                    {onDelete && (
                      <button onClick={() => onDelete(row)} className="text-red-600 hover:underline">حذف</button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
