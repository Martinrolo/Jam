import { Container, Form } from "react-bootstrap";
import SearchResult from "./SearchResult";
import { useSearchSongs } from "../hooks/useSearchSongs";

// interface SearchProps {
//     refreshAndNotify: () => void | Promise<void>;
// }

export default function Search()
{
    const { searchText, setSearchText, searchResults, isLoading, error } = useSearchSongs();
    
    if(isLoading) return <h1>Loading...</h1>
    if(error) return <h1>Server error</h1>
    
    return (
        <>
            <Container className="search-container">
                <Form.Control 
                    type="search"
                    placeholder="Search song..."
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                />
                    <div className="search-results">
                        {searchResults.map((track) => (
                            <SearchResult key={track.id} track={track}/>
                        ))}
                    </div>
            </Container>

        </>
    )
}