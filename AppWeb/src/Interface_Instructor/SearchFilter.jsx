import { useState, useEffect } from "react";
import axios from "axios";
import { URL_API } from '../constants';


const SearchFilter = ({ onSearchChange, onCategoryChange }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Cargar las categorías disponibles
    const loadCategories = () => {
      const CATEGORIAS_URL = `${URL_API}/categoryCourses`;
      axios
        .get(CATEGORIAS_URL)
        .then((response) => {
          setCategories(response.data);
        })
        .catch((error) => {
        });
    };
    loadCategories();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearchChange(value);
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategory(value);
    onCategoryChange(value);
  };

  return (
    <div className="search-filter-container">
      <div className="search-filter-elements">
        <input
          className="search-input"
          type="text"
          placeholder="Buscar por nombre"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        <select
          className="category-select"
          value={selectedCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default SearchFilter;
