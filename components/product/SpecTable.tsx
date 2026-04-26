export function SpecTable({ specs }: { specs: { key: string; value: string }[] }) {
  if (!specs || specs.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-blue-400 mb-4">Specifications</h3>
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <tbody className="divide-y divide-gray-200 bg-white">
            {specs.map((spec, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                <td className="py-3 pl-4 pr-3 text-sm font-medium text-blue-400 sm:pl-6 w-1/3">
                  {spec.key}
                </td>
                <td className="px-3 py-3 text-sm text-gray-600">
                  {spec.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
