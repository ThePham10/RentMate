import React, { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import {
  XIcon,
  PaperclipIcon,
  UploadIcon,
  SendIcon,
} from '../common/GeneralIcon';

function NewMaintenanceRequestModal({ onClose, onSubmit }) {
  const [values, setValues] = useState({
    title: '',
    description: '',
    priority: 'low',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handlePriorityChange = (priority) => {
    setValues((prev) => ({ ...prev, priority }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = 'Please enter a title';
    if (!values.description.trim()) {
      nextErrors.description = 'Please describe the issue';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit(values);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 px-3">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            New Maintenance Request
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 transition hover:text-slate-600"
          >
            <span className="sr-only">Close</span>
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          <Input
            label="Title"
            name="title"
            placeholder="Brief issue title (e.g., Leaking faucet)"
            value={values.title}
            onChange={handleChange('title')}
            error={errors.title}
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              name="description"
              className={`input-field min-h-[120px] resize-none ${
                errors.description ? 'input-error' : ''
              }`}
              placeholder="Describe the issue, affected area, and any access instructions"
              value={values.description}
              onChange={handleChange('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.description}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Upload Image
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <PaperclipIcon className="h-4 w-4" />
                <span>Attach photo (optional)</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={UploadIcon}
              >
                Upload
              </Button>
            </div>
          </div>

          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Priority
            </span>
            <div className="flex flex-wrap gap-2">
              {['low', 'medium', 'high'].map((level) => {
                const isActive = values.priority === level;
                const base =
                  'rounded-full border px-3 py-1 text-xs font-medium transition';
                const active =
                  'border-primary-500 bg-primary-50 text-primary-700';
                const inactive =
                  'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handlePriorityChange(level)}
                    className={`${base} ${isActive ? active : inactive}`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={SendIcon}
            >
              Submit Request
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewMaintenanceRequestModal;
