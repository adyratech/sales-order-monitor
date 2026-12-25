import { formatCount } from '../utils/format';
import { PAGE_SIZES } from '../utils/orderQuery';
import { pageWindow } from '../utils/pagination';
import { Icon } from './Icon';

interface Props {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPage: (page: number) => void;
  onPageSize: (pageSize: number) => void;
}

export function Pagination({ page, pageSize, total, totalPages, onPage, onPageSize }: Props) {
  return (
    <nav className="pagination" aria-label="Order pages">
      <label className="page-size">
        Rows per page
        <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
          {PAGE_SIZES.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <p>
        Page {formatCount(page)} of {formatCount(totalPages)}
        <span className="visually-hidden">, {formatCount(total)} orders</span>
      </p>
      <div className="page-buttons">
        <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 1}>
          <Icon name="left" size={16} /> <span>Previous</span>
        </button>
        {pageWindow(page, totalPages).map((item, index) =>
          item === null ? (
            <span key={`gap-${index}`} className="page-number page-gap">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className="page-number"
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => item !== page && onPage(item)}
            >
              {item}
            </button>
          ),
        )}
        <button type="button" onClick={() => onPage(page + 1)} disabled={page >= totalPages}>
          <span>Next</span> <Icon name="right" size={16} />
        </button>
      </div>
    </nav>
  );
}
