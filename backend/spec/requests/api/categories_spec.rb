require 'rails_helper'

RSpec.describe "Api::Categories", type: :request do
  before do
    host! "localhost"
    Expense.delete_all
    Category.delete_all
  end

  describe "GET /api/categories" do
    let!(:food) { Category.create!(name: "Food") }
    let!(:transport) { Category.create!(name: "Transport") }
    let!(:supplies) { Category.create!(name: "Supplies") }

    it "returns all categories" do
      get "/api/categories"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
      expect(json.map { |c| c["name"] }).to include("Food", "Transport", "Supplies")
    end

    it "returns categories in alphabetical order" do
      get "/api/categories"

      json = JSON.parse(response.body)
      expect(json.map { |c| c["name"] }).to eq([ "Food", "Supplies", "Transport" ])
    end
  end

  describe "POST /api/categories" do
    it "creates a category with its icon" do
      post "/api/categories", params: { category: { name: "Pets", icon: "👤" } }

      expect(response).to have_http_status(:created)
      expect(JSON.parse(response.body).slice("name", "icon")).to eq("name" => "Pets", "icon" => "👤")
    end

    it "rejects duplicate and empty names" do
      Category.create!(name: "Pets")

      post "/api/categories", params: { category: { name: "pets", icon: "📦" } }
      expect(response).to have_http_status(:unprocessable_entity)

      post "/api/categories", params: { category: { name: "", icon: "📦" } }
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "PATCH /api/categories/:id" do
    it "updates the existing category" do
      category = Category.create!(name: "Pets")

      patch "/api/categories/#{category.id}", params: { category: { name: "Animals", icon: "👤" } }

      expect(response).to have_http_status(:success)
      expect(category.reload.attributes.slice("name", "icon")).to eq("name" => "Animals", "icon" => "👤")
    end
  end

  describe "DELETE /api/categories/:id" do
    it "prevents deleting a category used by an expense" do
      category = Category.create!(name: "Pets")
      Expense.create!(description: "Pet food", amount: 10, date: Date.current, category: category)

      delete "/api/categories/#{category.id}"

      expect(response).to have_http_status(:unprocessable_entity)
      expect(Category.exists?(category.id)).to be(true)
    end
  end
end
