class Expense < ApplicationRecord
  belongs_to :category

  validate :date_cannot_be_in_the_future

  private

  def date_cannot_be_in_the_future
    errors.add(:date, "cannot be in the future") if date.present? && date > Date.current
  end
end
