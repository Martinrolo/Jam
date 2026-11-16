import { useEffect, useState } from "react";
import { Container, Form } from "react-bootstrap";
import SearchResult from "./SearchResult";
import { useSearchSongs } from "./hooks/useSearchSongs";
import { useAccessToken } from "./contexts/AuthContext";

interface SearchProps {
    refresh: () => void | Promise<void>;
}

export default function Search({ refresh }: SearchProps)
{
    const accessToken = useAccessToken();
    const { searchText, setSearchText, searchResults } = useSearchSongs(accessToken);
    return (
        <>
            <Container>
                <Form.Control 
                    type="search"
                    placeholder="Search song..."
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                />
            </Container>
            <div className="search-results">
                {/* TODO: Create song component with button to add to playlist */}

                {searchResults.map((track) => (
                    <SearchResult key={track.id} track={track} refresh={refresh}/>
                ))}
            </div>
        </>
    )
}