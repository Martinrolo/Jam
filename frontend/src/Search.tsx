import { useEffect, useState } from "react";
import { Container, Form } from "react-bootstrap";
import type { Track } from "./misc/types";
import SearchResult from "./SearchResult";
import { API } from "./misc/constants";
import { useSearchSongs } from "./hooks/useSearchSongs";

interface SearchProps {
    accessToken: string
}

export default function Search({ accessToken }: SearchProps)
{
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
                    <SearchResult track={track}/>
                ))}
            </div>
        </>
    )
}