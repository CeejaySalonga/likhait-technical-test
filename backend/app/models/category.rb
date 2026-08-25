class Category < ApplicationRecord
  ICONS = %w[🍔 🚗 🎬 🛍️ 📄 🏥 📚 ✈️ 👤 📦].freeze

  has_many :expenses, dependent: :restrict_with_error

  before_validation { self.icon = "📦" if icon.blank? }
  validates :name, presence: true, uniqueness: { case_sensitive: false }
  validates :icon, inclusion: { in: ICONS }
end
