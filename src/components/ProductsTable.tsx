import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "flowbite-react";
import {
  PencilIcon,
  TrashIcon,
  ArrowUpIcon,
  EyeIcon,
} from "@heroicons/react/20/solid";
import { Product } from "@/types/product.types";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { CheckCircle, Package } from "lucide-react";
import { ProductDetailsModal } from "@/components/ProductDetailsModal";
import { isLowStock } from "@/helpers/stock.helper";

// Extendemos Product internamente para que TS sepa que trae el originalIndex
type ProductWithIndex = Product & { originalIndex?: number };

interface ProductsTableProps {
  products: ProductWithIndex[];
  onDelete: (product: Product) => void;
  currentPage: number;
  itemsPerPage: number;
  onSort: (column: string) => void;
  currentSortColumn: string | null;
  currentSortDirection: "asc" | "desc" | null;
  visibleColumns?: Set<string>;
}

export function ProductsTable({
  products,
  onDelete,
  currentPage,
  itemsPerPage,
  onSort,
  currentSortColumn,
  currentSortDirection,
  visibleColumns,
}: ProductsTableProps) {
  // Si no se pasa visibleColumns, se muestran todas
  const isVisible = (col: string) => !visibleColumns || visibleColumns.has(col);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(
    null,
  );
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const formatARS = useMemo(
    () =>
      new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        minimumFractionDigits: 2,
      }),
    [],
  );

  const handleOpenDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailsModalOpen(false);
    setSelectedProduct(null);
  };

  const renderSortArrow = (column: string) => {
    const isActive = currentSortColumn === column;
    return (
      <ArrowUpIcon
        className={`w-3 h-3 ms-1 transition-all duration-150 ${isActive && currentSortDirection
          ? currentSortDirection === "desc"
            ? "rotate-180 opacity-100"
            : "opacity-100"
          : "opacity-0"
          }`}
      />
    );
  };

  const hideOnTablet = "hidden lg:table-cell!";
  const hideOnMobile = "hidden md:table-cell!";

  return (
    <div className="w-full">
      {/* VISTA MÓVIL: CARDS TÁCTILES (< md) */}
      <div className="md:hidden space-y-2.5">
        {products.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs bg-[#12101F]/60 rounded-2xl border border-white/5">
            No se encontraron productos.
          </div>
        ) : (
          products.map((product) => {
            const stock = product.stock ?? 0;
            const isOut = stock <= 0;
            const isLow = isLowStock(product);

            const borderClass = isOut
              ? "border-rose-500/25 hover:border-rose-500/40"
              : isLow
                ? "border-amber-500/25 hover:border-amber-500/40"
                : "border-white/10 hover:border-indigo-500/30";

            const badgeClass = isOut
              ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
              : isLow
                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

            const badgeText = isOut
              ? "Agotado"
              : isLow
                ? `Stock: ${stock} (Bajo)`
                : `Stock: ${stock}`;

            return (
              <div
                key={product.id}
                className={`bg-[#12101F]/90 border ${borderClass} rounded-2xl p-3 shadow-md transition active:bg-[#171427]`}
              >
                <div className="flex gap-3 items-start">
                  {/* Miniatura / Icono */}
                  <div className="w-14 h-14 rounded-xl bg-slate-800/80 border border-white/5 flex items-center justify-center shrink-0 overflow-hidden text-slate-500">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package className="w-6 h-6" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1.5">
                      <h3 className="text-xs font-semibold text-white truncate">
                        {product.name}
                      </h3>
                      <span
                        className={`shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${badgeClass}`}
                      >
                        {badgeText}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {product.barcode ? `SKU: #${product.barcode}` : `#${product.originalIndex}`}
                      {product.category?.name ? ` · ${product.category.name}` : ""}
                      {!product.showingInCatalog && " · (Oculto)"}
                    </p>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                      <span className="text-sm font-bold text-emerald-400 font-mono">
                        {formatARS.format(product.price ?? 0)}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenDetails(product)}
                          className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition active:scale-95"
                          title="Ver detalles"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        <Link
                          to={ROUTES.products.edit(product.id)}
                          className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition active:scale-95"
                          title="Editar producto"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => onDelete(product)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition active:scale-95"
                          title="Eliminar producto"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* VISTA ESCRITORIO: TABLA ORIGINAL (md+) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl management-table-container">
        <Table hoverable className="w-full management-table">
        <TableHead className="bg-[#1b1b21] border-b border-white/10 text-slate-300 [&_th]:!bg-transparent [&_th]:transition-all [&_th:hover]:!bg-white/5 [&_th]:font-semibold [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wider">
          <TableRow className="hover:bg-transparent border-none">
            <TableHeadCell
              className="px-4 w-14 cursor-pointer select-none"
              onClick={() => onSort('rowNum')}
            >
              <div className="flex items-center">
                # {renderSortArrow('rowNum')}
              </div>
            </TableHeadCell>

            <TableHeadCell
              className="cursor-pointer select-none text-left"
              onClick={() => onSort('name')}
            >
              <div className="relative inline-flex items-center">
                <span>Nombre</span>
                <div className="absolute -right-6">{renderSortArrow('name')}</div>
              </div>
            </TableHeadCell>

            {isVisible('barcode') && (
              <TableHeadCell
                className="cursor-pointer select-none text-center"
                onClick={() => onSort('barcode')}
              >
                <div className="relative inline-flex items-center justify-center">
                  <span>Código</span>
                  <div className="absolute -right-6">{renderSortArrow('barcode')}</div>
                </div>
              </TableHeadCell>
            )}

            {isVisible('category') && (
              <TableHeadCell
                className={`${hideOnTablet} cursor-pointer select-none text-center`}
                onClick={() => onSort('category.name')}
              >
                <div className="relative inline-flex items-center justify-center">
                  <span>Categoría</span>
                  <div className="absolute -right-6">{renderSortArrow('category.name')}</div>
                </div>
              </TableHeadCell>
            )}

            {isVisible('provider') && (
              <TableHeadCell
                className={`${hideOnTablet} cursor-pointer select-none text-center`}
                onClick={() => onSort('provider.businessName')}
              >
                <div className="relative inline-flex items-center justify-center">
                  <span>Proveedor</span>
                  <div className="absolute -right-6">{renderSortArrow('provider.businessName')}</div>
                </div>
              </TableHeadCell>
            )}

            {isVisible('stock') && (
              <TableHeadCell
                className={`${hideOnMobile} cursor-pointer select-none text-center`}
                onClick={() => onSort('stock')}
              >
                <div className="relative inline-flex items-center justify-center">
                  <span>Stock</span>
                  <div className="absolute -right-6">{renderSortArrow('stock')}</div>
                </div>
              </TableHeadCell>
            )}

            {isVisible('price') && (
              <TableHeadCell
                className={`${hideOnMobile} cursor-pointer select-none text-center`}
                onClick={() => onSort('price')}
              >
                <div className="relative inline-flex items-center justify-center">
                  <span>Precio</span>
                  <div className="absolute -right-6">{renderSortArrow('price')}</div>
                </div>
              </TableHeadCell>
            )}

            <TableHeadCell className="select-none text-center">Acciones</TableHeadCell>

            {isVisible('catalog') && (
              <TableHeadCell
                className="cursor-pointer select-none text-center"
                onClick={() => onSort('showingInCatalog')}
              >
                <div className="relative inline-flex items-center justify-center">
                  <span className="md:hidden">Cat.</span>
                  <span className="hidden md:inline">Catálogo</span>
                  <div className="absolute -right-6">{renderSortArrow('showingInCatalog')}</div>
                </div>
              </TableHeadCell>
            )}
          </TableRow>
        </TableHead>

        <TableBody className="divide-y divide-white/5">
          {products.map((product) => (
            <TableRow
              key={product.id}
              className="bg-transparent hover:bg-white/5 transition-colors text-sm border-white/5 group"
            >
              <TableCell className="px-4 font-bold text-slate-300 group-hover:text-indigo-400 transition-colors">
                {product.originalIndex}
              </TableCell>

              <TableCell className="text-left py-3">
                <div className="flex flex-col items-start justify-center">
                  <span className="font-semibold text-slate-100">{product.name}</span>
                </div>
              </TableCell>

              {isVisible('barcode') && (
                <TableCell className="text-center font-mono text-slate-300">
                  {product.barcode || <span className="text-slate-500 italic">-</span>}
                </TableCell>
              )}

              {isVisible('category') && (
                <TableCell className={`${hideOnTablet} text-center text-slate-300`}>
                  {product.category?.name || <span className="text-slate-500 italic">Sin categoría</span>}
                </TableCell>
              )}

              {isVisible('provider') && (
                <TableCell className={`${hideOnTablet} text-center text-slate-300`}>
                  {product.provider?.businessName || product.provider?.name || (
                    <span className="text-slate-500 italic text-xs">Sin proveedor</span>
                  )}
                </TableCell>
              )}


              {isVisible('stock') && (
                <TableCell className={`${hideOnMobile} font-bold text-center`}>
                  <span className={product.stock === 0 ? 'text-rose-400 font-bold drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]' : 'text-slate-200'}>
                    {product.stock ?? 0}
                  </span>
                </TableCell>
              )}

              {isVisible('price') && (
                <TableCell className={`${hideOnMobile} font-mono text-emerald-400 text-center font-semibold text-sm`}>
                  {formatARS.format(product.price ?? 0)}
                </TableCell>
              )}

              <TableCell>
                <div className="flex items-center justify-center gap-3">
                  <button
                    title="Ver detalles"
                    className="text-slate-400 hover:text-indigo-400 transition-colors active:scale-95 cursor-pointer"
                    onClick={() => handleOpenDetails(product)}
                  >
                    <EyeIcon className="w-5 h-5" />
                  </button>
                  <Link
                    title="Editar producto"
                    to={ROUTES.products.edit(product.id)}
                    className="text-slate-400 hover:text-amber-400 transition-colors active:scale-95"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </Link>
                  <button
                    title="Eliminar producto"
                    onClick={() => onDelete(product)}
                    className="text-slate-400 hover:text-rose-400 transition-colors active:scale-95 cursor-pointer"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </TableCell>

              {isVisible('catalog') && (
                <TableCell>
                  <div className="flex justify-center items-center">
                    {product.showingInCatalog && <CheckCircle className="w-5 h-5 text-green-500" />}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>

      {isDetailsModalOpen && selectedProduct && (
        <ProductDetailsModal
          isOpen={isDetailsModalOpen}
          product={selectedProduct}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
}

