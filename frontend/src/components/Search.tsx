import { Container, Form } from "react-bootstrap";
import SearchResult from "./SearchResult";
import { useSearchSongs } from "../hooks/useSearchSongs";
import { useAccessToken } from "../contexts/AuthContext";

interface SearchProps {
    refreshAndNotify: () => void | Promise<void>;
}

export default function Search({ refreshAndNotify }: SearchProps)
{
    const accessToken = useAccessToken();
    const { searchText, setSearchText, searchResults } = useSearchSongs(accessToken);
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
                            <SearchResult key={track.id} track={track} refreshAndNotify={refreshAndNotify}/>
                        ))}
                    </div>
            </Container>

        </>
    )
}